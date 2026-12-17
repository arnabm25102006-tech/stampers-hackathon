import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

    // 2. Validate attempt ID.
    const body = await request.json().catch(() => null);

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.attemptId !== "string" ||
      !uuidRegex.test(body.attemptId)
    ) {
      return json(
        { success: false, message: "A valid exam attempt ID is required." },
        400
      );
    }

    // 3. Verify attempt ownership.
    const { data: attempt, error: attemptError } = await supabaseAdmin
      .from("innovation_attempts")
      .select("id, user_id, quiz_id, status, expires_at, score, total_questions")
      .eq("id", body.attemptId)
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (attemptError) {
      console.error("Innovation submission attempt lookup:", attemptError);
      return json(
        { success: false, message: "Unable to verify your exam attempt." },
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

    // 4. Make repeated submissions idempotent.
    if (attempt.status === "submitted") {
      return json({
        success: true,
        message: "Your exam has already been submitted.",
        result: {
          attemptId: attempt.id,
          status: attempt.status,
          score: attempt.score,
          totalQuestions: attempt.total_questions,
        },
      });
    }

    if (!["in_progress", "expired"].includes(attempt.status)) {
      return json(
        { success: false, message: "This exam attempt cannot be submitted." },
        409
      );
    }

    const isExpired =
      attempt.status === "expired" ||
      new Date(attempt.expires_at).getTime() <= Date.now();

    // 5. Fetch the official question key.
    // Correct answers remain on the server.
    const { data: questions, error: questionError } = await supabaseAdmin
      .from("innovation_questions")
      .select("id, correct_option, points")
      .eq("quiz_id", attempt.quiz_id)
      .eq("is_active", true);

    if (questionError || !questions) {
      console.error("Innovation scoring question lookup:", questionError);
      return json(
        { success: false, message: "Unable to calculate your exam score." },
        500
      );
    }

    // 6. Fetch saved participant answers.
    const { data: answers, error: answerError } = await supabaseAdmin
      .from("innovation_answers")
      .select("question_id, selected_option")
      .eq("attempt_id", attempt.id);

    if (answerError || !answers) {
      console.error("Innovation scoring answer lookup:", answerError);
      return json(
        { success: false, message: "Unable to retrieve your saved answers." },
        500
      );
    }

    // 7. Calculate score exclusively on the server.
    const questionMap = new Map(
      questions.map((question) => [question.id, question])
    );

    let score = 0;
    let correctCount = 0;

    for (const answer of answers) {
      const question = questionMap.get(answer.question_id);

      if (
        question &&
        Number.isInteger(answer.selected_option) &&
        answer.selected_option === question.correct_option
      ) {
        score += question.points;
        correctCount += 1;
      }
    }

    const answeredCount = answers.length;
    const totalQuestions = attempt.total_questions;
    const totalMarks = questions.reduce(
      (sum, question) => sum + question.points,
      0
    );

    const finalStatus = isExpired ? "expired" : "submitted";
    const submittedAt = new Date().toISOString();

    // 8. Save the final result.
    if (attempt.status === "expired") {
      // An earlier request may already have marked this attempt expired.
      const { error: updateError } = await supabaseAdmin
        .from("innovation_attempts")
        .update({
          score,
          submitted_at: submittedAt,
        })
        .eq("id", attempt.id)
        .eq("user_id", authData.user.id)
        .eq("status", "expired");

      if (updateError) {
        console.error("Innovation expired result update:", updateError);
        return json(
          { success: false, message: "Unable to save your final result." },
          500
        );
      }
    } else {
      const { data: updatedAttempt, error: updateError } =
        await supabaseAdmin
          .from("innovation_attempts")
          .update({
            status: finalStatus,
            score,
            submitted_at: submittedAt,
          })
          .eq("id", attempt.id)
          .eq("user_id", authData.user.id)
          .eq("status", "in_progress")
          .select("id")
          .maybeSingle();

      if (updateError) {
        console.error("Innovation final submission:", updateError);
        return json(
          { success: false, message: "Unable to submit your exam." },
          500
        );
      }

      // Another request may have completed submission first.
      if (!updatedAttempt) {
        const { data: latestAttempt } = await supabaseAdmin
          .from("innovation_attempts")
          .select("id, status, score, total_questions")
          .eq("id", attempt.id)
          .eq("user_id", authData.user.id)
          .maybeSingle();

        if (!latestAttempt) {
          return json(
            { success: false, message: "Unable to retrieve final result." },
            500
          );
        }

        return json({
          success: true,
          message: "Your exam submission has already been processed.",
          result: {
            attemptId: latestAttempt.id,
            status: latestAttempt.status,
            score: latestAttempt.score,
            totalQuestions: latestAttempt.total_questions,
          },
        });
      }
    }

    // 9. Return result without revealing answer keys.
    return json({
      success: true,
      message: isExpired
        ? "Your exam time expired. Your saved answers have been scored."
        : "Your exam has been submitted successfully.",
      result: {
        attemptId: attempt.id,
        status: finalStatus,
        score,
        totalMarks,
        correctAnswers: correctCount,
        answeredQuestions: answeredCount,
        unansweredQuestions: Math.max(0, totalQuestions - answeredCount),
        totalQuestions,
        submittedAt,
      },
    });
  } catch (error) {
    console.error("Innovation submit API error:", error);

    return json(
      { success: false, message: "An unexpected server error occurred." },
      500
    );
  }
}


