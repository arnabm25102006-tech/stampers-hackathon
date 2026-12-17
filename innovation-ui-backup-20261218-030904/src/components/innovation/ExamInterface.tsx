"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ExamMonitor from "./ExamMonitor";

type Question = {
  id: string;
  question: string;
  options: string[];
  points: number;
  order: number;
};

type ExamInterfaceProps = {
  attemptId: string;
};

export default function ExamInterface({ attemptId }: ExamInterfaceProps) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [review, setReview] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  const answersRef = useRef<Record<string, number>>({});
  const reviewRef = useRef<Record<string, boolean>>({});
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const submitRef = useRef(false);

  const reportSave = useCallback(
    (questionId: string, option: number, marked: boolean) => {
      setSaving(true);

      queueRef.current = queueRef.current
        .catch(() => undefined)
        .then(async () => {
          const response = await fetch("/api/innovation/answer", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              attemptId,
              questionId,
              selectedOption: option,
              isMarkedForReview: marked,
            }),
          });

          const data = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message || "Answer could not be saved.");
          }
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : "Save failed.");
        })
        .finally(() => setSaving(false));
    },
    [attemptId, token]
  );

  const submitExam = useCallback(async () => {
    if (submitRef.current || result) return;

    submitRef.current = true;
    setSubmitting(true);
    setDialog(false);
    setError("");

    try {
      await queueRef.current;

      const response = await fetch("/api/innovation/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ attemptId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Submission failed.");
      }

      setResult(data.result);
    } catch (err) {
      submitRef.current = false;
      setSubmitting(false);
      setError(err instanceof Error ? err.message : "Submission failed.");
    }
  }, [attemptId, token, result]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const { data, error: authError } = await supabase.auth.getSession();

        if (authError || !data.session?.access_token) {
          throw new Error("Please sign in again.");
        }

        const accessToken = data.session.access_token;
        if (!active) return;
        setToken(accessToken);

        const response = await fetch(
          `/api/innovation/questions?attemptId=${encodeURIComponent(attemptId)}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            cache: "no-store",
          }
        );

        const payload = await response.json();

        if (!response.ok || !payload.success) {
          throw new Error(payload.message || "Unable to load questions.");
        }

        if (!Array.isArray(payload.questions) || payload.questions.length !== 30) {
          throw new Error("The exam must contain exactly 30 questions.");
        }

        const restored: Record<string, number> = {};
        const restoredReview: Record<string, boolean> = {};

        for (const answer of payload.savedAnswers || []) {
          restored[answer.question_id] = answer.selected_option;
          restoredReview[answer.question_id] =
            answer.is_marked_for_review === true;
        }

        if (!active) return;

        setQuestions(payload.questions);
        setAnswers(restored);
        setReview(restoredReview);
        answersRef.current = restored;
        reviewRef.current = restoredReview;
        setSeconds(Math.max(0, payload.attempt.remainingSeconds || 0));
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load exam.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [attemptId]);

  useEffect(() => {
    if (loading || result || submitting || questions.length === 0) return;

    if (seconds <= 0) {
      void submitExam();
      return;
    }

    const timer = window.setTimeout(() => {
      setSeconds((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [seconds, loading, result, submitting, questions.length, submitExam]);

  const choose = (option: number) => {
    const question = questions[index];
    if (!question || submitting) return;

    const next = { ...answersRef.current, [question.id]: option };
    answersRef.current = next;
    setAnswers(next);
    reportSave(question.id, option, reviewRef.current[question.id] === true);
  };

  const toggleReview = () => {
    const question = questions[index];
    if (!question || submitting) return;

    const nextValue = !reviewRef.current[question.id];
    const next = { ...reviewRef.current, [question.id]: nextValue };

    reviewRef.current = next;
    setReview(next);

    if (answersRef.current[question.id] !== undefined) {
      reportSave(
        question.id,
        answersRef.current[question.id],
        nextValue
      );
    }
  };

  const answered = Object.keys(answers).length;
  const current = questions[index];

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#070b16] flex items-center justify-center text-white">
        <p>Preparing your examination...</p>
      </main>
    );
  }

  if (error && questions.length === 0) {
    return (
      <main className="min-h-screen bg-[#070b16] flex items-center justify-center p-6 text-white">
        <div className="max-w-lg rounded-2xl bg-slate-900 p-8 text-center">
          <h1 className="text-xl font-bold">Unable to load examination</h1>
          <p className="mt-4 text-sm text-red-300">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-blue-600 px-5 py-3">
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (result) {
    return (
      <main className="min-h-screen bg-[#070b16] flex items-center justify-center p-6 text-white">
        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-8 text-center">
          <div className="text-4xl text-emerald-400">✓</div>
          <h1 className="mt-5 text-2xl font-bold">Exam submitted</h1>
          <p className="mt-3 text-slate-400">Your result has been recorded.</p>
          <p className="mt-8 text-sm text-slate-400">Your score</p>
          <p className="mt-2 text-4xl font-bold">{result.score}</p>
          {result.totalMarks !== undefined && (
            <p className="mt-1 text-sm text-slate-400">out of {result.totalMarks}</p>
          )}
          <p className="mt-5 text-sm text-slate-400">
            Answered: {result.answeredQuestions ?? answered} / {result.totalQuestions}
          </p>
          <button
            onClick={() => router.push("/innovation/leaderboard")}
            className="mt-8 w-full rounded-xl bg-blue-600 px-5 py-3 font-bold"
          >
            View leaderboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070b16] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/95 px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-blue-400">STAMPERS</p>
            <h1 className="mt-1 font-bold">INNOVATION EXAMINATION</h1>
          </div>
          <div className="flex items-center gap-4">
            <p className={`font-mono text-xl font-bold ${seconds <= 300 ? "text-red-400" : ""}`}>
              {time}
            </p>
            <button onClick={() => setDialog(true)} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold">
              Submit exam
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl p-4 sm:p-7">
        {error && <p className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

        <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <div className="flex justify-between">
              <span className="text-sm text-slate-400">Exam progress</span>
              <span className="font-bold text-blue-400">{Math.round(answered / 30 * 100)}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full bg-blue-500" style={{ width: `${answered / 30 * 100}%` }} />
            </div>
            <p className="mt-3 text-sm text-slate-400">{answered} answered · {30 - answered} unanswered</p>
          </div>
          {token && <ExamMonitor attemptId={attemptId} accessToken={token} />}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_310px]">
          <section className="rounded-3xl border border-white/10 bg-slate-900 p-5 sm:p-8">
            {current && (
              <>
                <div className="flex justify-between gap-3">
                  <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-xs font-bold text-blue-300">
                    QUESTION {index + 1} OF {questions.length}
                  </span>
                  <span className="text-sm text-slate-400">{current.points} marks</span>
                </div>

                <h2 className="mt-7 whitespace-pre-wrap text-lg font-semibold leading-8 sm:text-xl">
                  {current.question}
                </h2>

                <div className="mt-7 space-y-3">
                  {current.options.map((option, optionIndex) => {
                    const selected = answers[current.id] === optionIndex;
                    return (
                      <button
                        key={optionIndex}
                        disabled={submitting}
                        onClick={() => choose(optionIndex)}
                        className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left ${
                          selected ? "border-blue-400 bg-blue-500/10" : "border-white/10 bg-slate-950 hover:bg-slate-800"
                        }`}
                      >
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${selected ? "bg-blue-600" : "bg-slate-800"}`}>
                          {String.fromCharCode(65 + optionIndex)}
                        </span>
                        <span className="pt-1 text-sm leading-6">{option}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
                  <button
                    disabled={index === 0}
                    onClick={() => setIndex((value) => value - 1)}
                    className="rounded-xl border border-white/10 px-5 py-3 text-sm disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <button
                    onClick={toggleReview}
                    className="rounded-xl border border-amber-400/30 px-4 py-3 text-sm text-amber-300"
                  >
                    {review[current.id] ? "Remove review mark" : "Mark for review"}
                  </button>
                  <button
                    disabled={index === questions.length - 1}
                    onClick={() => setIndex((value) => value + 1)}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </section>

          <aside className="rounded-3xl border border-white/10 bg-slate-900 p-5">
            <h2 className="font-bold">Question palette</h2>
            <div className="mt-5 grid grid-cols-5 gap-2">
              {questions.map((question, questionIndex) => {
                const isAnswered = answers[question.id] !== undefined;
                const isReview = review[question.id];

                return (
                  <button
                    key={question.id}
                    onClick={() => setIndex(questionIndex)}
                    className={`aspect-square rounded-xl border text-xs font-bold ${
                      index === questionIndex
                        ? "border-blue-300 bg-blue-600"
                        : isReview
                          ? "border-amber-400/30 bg-amber-400/15 text-amber-300"
                          : isAnswered
                            ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                            : "border-white/10 bg-slate-950 text-slate-400"
                    }`}
                  >
                    {questionIndex + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-xs text-slate-400">
              <p>🟢 Answered</p>
              <p>🟡 Marked for review</p>
              <p>⚪ Not answered</p>
              <p>🔵 Current question</p>
            </div>
            <p className="mt-6 text-xs text-slate-400">
              {saving ? "Saving answer..." : "Answer sync ready"}
            </p>
            <button onClick={() => setDialog(true)} className="mt-5 w-full rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-3 text-sm font-bold text-blue-300">
              Review and submit
            </button>
          </aside>
        </div>
      </div>

      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-7">
            <h2 className="text-xl font-bold">Confirm submission</h2>
            <p className="mt-3 text-sm text-slate-400">
              You have answered {answered} of {questions.length} questions.
              Unanswered questions will receive no marks.
            </p>
            <div className="mt-7 flex gap-3">
              <button onClick={() => setDialog(false)} className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm">
                Continue exam
              </button>
              <button onClick={() => void submitExam()} disabled={submitting} className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold disabled:opacity-50">
                Confirm submit
              </button>
            </div>
          </div>
        </div>
      )}

      {submitting && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80">
          <p className="rounded-xl bg-slate-900 p-6 font-semibold">Submitting examination...</p>
        </div>
      )}
    </main>
  );
}
