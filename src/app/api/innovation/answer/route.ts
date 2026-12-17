import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    // 1. Authenticate participant.
    const authorization = request.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
      return Response.json(
        { success: false, message: "Please sign in to continue." },
        { status: 401 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey) {
      return Response.json(
        { success: false, message: "Authentication configuration error." },
        { status: 500 }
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
      return Response.json(
        { success: false, message: "Invalid session. Please sign in again." },
        { status: 401 }
      );
    }

    // 2. Validate request body.
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const { attemptId, questionId, selectedOption, isMarkedForReview } = body;

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      typeof attemptId !== "string" ||
      !uuidRegex.test(attemptId) ||
      typeof questionId !== "string" ||
      !uuidRegex.test(questionId) ||
      !Number.isInteger(selectedOption) ||
      selectedOption < 0 ||
      (isMarkedForReview !== undefined && typeof isMarkedForReview !== "boolean")
    ) {
      return Response.json(
        { success: false, message: "Invalid attempt, question or answer." },
        { status: 400 }
      );
    }

    // 3. Verify attempt ownership and status.
    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from("innovation_attempts")
      .select("id, user_id, status, expires_at, quiz_id")
      .eq("id", attemptId)
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (attemptError) {
      console.error("Innovation attempt lookup:", attemptError);

      return Response.json(
        { success: false, message: "Unable to verify exam attempt." },
        { status: 500 }
      );
    }

    if (!attempt) {
      return Response.json(
        { success: false, message: "Exam attempt not found." },
        { status: 404 }
      );
    }

    if (attempt.quiz_id !== "8eab0d6f-8e4c-4ae7-93e5-885dce0408a6") {
      return Response.json(
        { success: false, message: "This attempt does not belong to STAMPERS INNOVATION." },
        { status: 403 }
      );
    }

    if (attempt.status !== "in_progress") {
      return Response.json(
        { success: false, message: "This exam is no longer active." },
        { status: 409 }
      );
    }

    // 4. Check server-controlled expiry.
    if (new Date(attempt.expires_at).getTime() <= Date.now()) {
      await supabaseAdmin
        .from("innovation_attempts")
        .update({ status: "expired" })
        .eq("id", attempt.id)
        .eq("status", "in_progress");

      return Response.json(
        { success: false, message: "Your exam time has expired." },
        { status: 410 }
      );
    }

    // 5. Validate question and selected option.
    const { data: question, error: questionError } = await supabaseAdmin
      .from("innovation_questions")
      .select("id, options")
      .eq("id", questionId)
      .eq("quiz_id", attempt.quiz_id)
      .eq("is_active", true)
      .maybeSingle();

    if (questionError) {
      console.error("Innovation question lookup:", questionError);

      return Response.json(
        { success: false, message: "Unable to verify question." },
        { status: 500 }
      );
    }

    if (!question) {
      return Response.json(
        { success: false, message: "Question not found or inactive." },
        { status: 404 }
      );
    }

    if (
      !Array.isArray(question.options) ||
      selectedOption >= question.options.length
    ) {
      return Response.json(
        { success: false, message: "Selected option is invalid." },
        { status: 400 }
      );
    }

    // 6. Save or update the participant's answer.
    const { data: savedAnswer, error: saveError } = await supabaseAdmin
      .from("innovation_answers")
      .upsert(
        {
          attempt_id: attempt.id,
          question_id: question.id,
          selected_option: selectedOption,
          is_marked_for_review: isMarkedForReview === true,
          answered_at: new Date().toISOString(),
        },
        {
          onConflict: "attempt_id,question_id",
        }
      )
      .select("id, question_id, selected_option, answered_at")
      .single();

    if (saveError) {
      console.error("Innovation answer save:", saveError);

      return Response.json(
        { success: false, message: "Unable to save your answer." },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      message: "Answer saved successfully.",
      answer: savedAnswer,
    });
  } catch (error) {
    console.error("Innovation answer API error:", error);

    return Response.json(
      { success: false, message: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}


