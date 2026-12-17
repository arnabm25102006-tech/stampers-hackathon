import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const QUIZ_ID = "8eab0d6f-8e4c-4ae7-93e5-885dce0408a6";
const REQUIRED_QUESTIONS = 30;

export async function POST(request: Request) {
  try {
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

    const userId = authData.user.id;

    const { data: quiz, error: quizError } = await supabaseAdmin
      .from("innovation_quizzes")
      .select("id, title, duration_minutes, total_questions, is_active")
      .eq("id", QUIZ_ID)
      .eq("is_active", true)
      .maybeSingle();

    if (quizError || !quiz) {
      console.error("Quiz lookup error:", quizError);
      return Response.json(
        { success: false, message: "Examination is unavailable." },
        { status: 500 }
      );
    }

    const { count, error: questionError } = await supabaseAdmin
      .from("innovation_questions")
      .select("id", { count: "exact", head: true })
      .eq("quiz_id", QUIZ_ID)
      .eq("is_active", true);

    if (questionError) {
      console.error("Question count error:", questionError);
      return Response.json(
        { success: false, message: "Unable to verify exam questions." },
        { status: 500 }
      );
    }

    if (count !== REQUIRED_QUESTIONS || quiz.total_questions !== REQUIRED_QUESTIONS) {
      return Response.json(
        {
          success: false,
          message: `Expected ${REQUIRED_QUESTIONS} questions. Found ${count ?? 0}.`,
        },
        { status: 409 }
      );
    }

    const { data: existing, error: existingError } = await supabaseAdmin
      .from("innovation_attempts")
      .select("id, user_id, quiz_id, status, started_at, expires_at, total_questions")
      .eq("user_id", userId)
      .maybeSingle();

    if (existingError) {
      console.error("Existing attempt error:", existingError);
      return Response.json(
        { success: false, message: "Unable to check previous attempt." },
        { status: 500 }
      );
    }

    if (existing) {
      if (existing.quiz_id !== QUIZ_ID) {
        return Response.json(
          { success: false, message: "An exam attempt already exists for your account." },
          { status: 409 }
        );
      }

      if (
        existing.status === "in_progress" &&
        new Date(existing.expires_at).getTime() > Date.now()
      ) {
        return Response.json({
          success: true,
          message: "Existing exam attempt retrieved.",
          attempt: existing,
          resumed: true,
        });
      }

      if (
        existing.status === "in_progress" &&
        new Date(existing.expires_at).getTime() <= Date.now()
      ) {
        const { error: expireError } = await supabaseAdmin
          .from("innovation_attempts")
          .update({ status: "expired" })
          .eq("id", existing.id)
          .eq("status", "in_progress");

        if (expireError) {
          console.error("Expiration error:", expireError);
          return Response.json(
            { success: false, message: "Unable to expire previous attempt." },
            { status: 500 }
          );
        }
      }

      return Response.json(
        {
          success: false,
          message: "Your previous exam attempt is no longer available. Second attempts are not permitted.",
        },
        { status: 409 }
      );
    }

    const now = new Date();
    const durationMinutes = quiz.duration_minutes || 30;

    const expiresAt = new Date(
      now.getTime() + durationMinutes * 60 * 1000
    ).toISOString();

    const { data: attempt, error: insertError } = await supabaseAdmin
      .from("innovation_attempts")
      .insert({
        user_id: userId,
        quiz_id: QUIZ_ID,
        status: "in_progress",
        started_at: now.toISOString(),
        expires_at: expiresAt,
        total_questions: quiz.total_questions,
        score: 0,
      })
      .select("id, user_id, quiz_id, status, started_at, expires_at, total_questions")
      .single();

    if (insertError) {
      console.error("Attempt creation error:", insertError);

      if (insertError.code === "23505") {
        return Response.json(
          { success: false, message: "An exam attempt already exists. Please refresh." },
          { status: 409 }
        );
      }

      return Response.json(
        { success: false, message: "Could not start the exam." },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      message: "Your STAMPERS INNOVATION examination has started.",
      attempt,
      resumed: false,
    });
  } catch (error) {
    console.error("Innovation start API error:", error);

    return Response.json(
      { success: false, message: "Unexpected server error." },
      { status: 500 }
    );
  }
}
