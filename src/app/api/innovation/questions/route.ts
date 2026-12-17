import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    // 1. Verify participant authentication.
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
        { success: false, message: "Your session is invalid. Please sign in again." },
        { status: 401 }
      );
    }

    // 2. Validate attempt ID.
    const attemptId = new URL(request.url).searchParams.get("attemptId");

    if (!attemptId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(attemptId)) {
      return Response.json(
        { success: false, message: "A valid exam attempt ID is required." },
        { status: 400 }
      );
    }

    // 3. Verify ownership and attempt status.
    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from("innovation_attempts")
      .select("id, user_id, quiz_id, status, expires_at, total_questions")
      .eq("id", attemptId)
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (attemptError) {
      console.error("Innovation attempt lookup:", attemptError);

      return Response.json(
        { success: false, message: "Unable to verify your exam attempt." },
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
        { success: false, message: "This exam attempt is no longer active." },
        { status: 409 }
      );
    }

    // 4. Expire overdue attempts.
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

    // 5. Fetch only public question fields.
    // Never select correct_option or explanation here.
    const { data: questions, error: questionError } =
      await supabaseAdmin
        .from("innovation_questions")
        .select("id, question_text, options, points, order_index")
        .eq("quiz_id", attempt.quiz_id)
        .eq("is_active", true)
        .order("order_index", { ascending: true })
        .limit(30);

    if (questionError) {
      console.error("Innovation questions lookup:", questionError);

      return Response.json(
        { success: false, message: "Unable to load exam questions." },
        { status: 500 }
      );
    }

    if (!questions || questions.length !== 30) {
      return Response.json(
        { success: false, message: "The exam question bank is incomplete." },
        { status: 409 }
      );
    }

    // 6. Return previously saved answers for resume support.
    const { data: savedAnswers, error: answerError } =
      await supabaseAdmin
        .from("innovation_answers")
        .select("question_id, selected_option")
        .eq("attempt_id", attempt.id);

    if (answerError) {
      console.error("Innovation saved answers lookup:", answerError);

      return Response.json(
        { success: false, message: "Unable to load saved answers." },
        { status: 500 }
      );
    }

    const safeQuestions = questions.map((question) => ({
      id: question.id,
      question: question.question_text,
      options: question.options,
      points: question.points,
      order: question.order_index,
    }));

    return Response.json({
      success: true,
      attempt: {
        id: attempt.id,
        expiresAt: attempt.expires_at,
        totalQuestions: attempt.total_questions,
        remainingSeconds: Math.max(
          0,
          Math.floor(
            (new Date(attempt.expires_at).getTime() - Date.now()) / 1000
          )
        ),
      },
      questions: safeQuestions,
      savedAnswers: savedAnswers ?? [],
    });
  } catch (error) {
    console.error("Innovation questions API error:", error);

    return Response.json(
      { success: false, message: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}

