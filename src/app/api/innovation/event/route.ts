import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = [
  "tab_hidden",
  "window_blur",
  "fullscreen_exit",
  "copy_attempt",
  "paste_attempt",
  "cut_attempt",
  "context_menu",
  "camera_permission_denied",
  "camera_unavailable",
  "camera_track_ended",
  "multiple_faces_detected",
  "no_face_detected",
];

function json(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  try {
    // 1. Authenticate participant.
    const authorization = request.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
      return json(
        { success: false, message: "Please sign in to continue." },
        401
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey) {
      return json(
        { success: false, message: "Authentication configuration error." },
        500
      );
    }

    const authClient = createSupabaseClient(supabaseUrl, anonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data: authData, error: authError } =
      await authClient.auth.getUser(token);

    if (authError || !authData.user) {
      return json(
        { success: false, message: "Your session is invalid. Please sign in again." },
        401
      );
    }

    // 2. Validate request body.
    const body = await request.json().catch(() => null);

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.attemptId !== "string" ||
      !uuidRegex.test(body.attemptId) ||
      typeof body.eventType !== "string" ||
      !ALLOWED_EVENTS.includes(body.eventType)
    ) {
      return json(
        { success: false, message: "Invalid event information." },
        400
      );
    }

    // 3. Validate optional event details.
    const details =
      body.details === undefined || body.details === null
        ? {}
        : body.details;

    if (
      typeof details !== "object" ||
      Array.isArray(details)
    ) {
      return json(
        { success: false, message: "Event details must be an object." },
        400
      );
    }

    const detailsSize = JSON.stringify(details).length;

    if (detailsSize > 2000) {
      return json(
        { success: false, message: "Event details are too large." },
        400
      );
    }

    // 4. Verify attempt ownership.
    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from("innovation_attempts")
      .select("id, user_id, status, expires_at, quiz_id")
      .eq("id", body.attemptId)
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (attemptError) {
      console.error("Innovation event attempt lookup:", attemptError);

      return json(
        { success: false, message: "Unable to verify exam attempt." },
        500
      );
    }

    if (!attempt) {
      return json(
        { success: false, message: "Exam attempt not found." },
        404
      );
    }

    if (attempt.quiz_id !== "8eab0d6f-8e4c-4ae7-93e5-885dce0408a6") {
      return json(
        { success: false, message: "This attempt does not belong to STAMPERS INNOVATION." },
        403
      );
    }

    if (attempt.status !== "in_progress") {
      return json(
        { success: false, message: "This exam is no longer active." },
        409
      );
    }

    // 5. Enforce server-side expiry.
    if (new Date(attempt.expires_at).getTime() <= Date.now()) {
      await supabaseAdmin
        .from("innovation_attempts")
        .update({ status: "expired" })
        .eq("id", attempt.id)
        .eq("status", "in_progress");

      return json(
        { success: false, message: "Your exam time has expired." },
        410
      );
    }

    // 6. Store the event.
    const { data: savedEvent, error: saveError } = await supabaseAdmin
      .from("innovation_events")
      .insert({
        attempt_id: attempt.id,
        event_type: body.eventType,
        details,
      })
      .select("id, event_type, created_at")
      .single();

    if (saveError) {
      console.error("Innovation event save:", saveError);

      return json(
        { success: false, message: "Unable to record exam event." },
        500
      );
    }

    return json({
      success: true,
      message: "Exam event recorded.",
      event: savedEvent,
    });
  } catch (error) {
    console.error("Innovation event API error:", error);

    return json(
      { success: false, message: "An unexpected server error occurred." },
      500
    );
  }
}

