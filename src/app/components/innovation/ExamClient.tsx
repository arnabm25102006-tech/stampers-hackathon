"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Question = {
  id: string;
  question: string;
  options: string[];
  points: number;
  order: number;
};

type ExamResult = {
  score: number;
  totalMarks: number;
  correctAnswers: number;
  answeredQuestions: number;
  unansweredQuestions: number;
  totalQuestions: number;
  status: string;
};

export default function ExamClient({ attemptId }: { attemptId: string }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const [remaining, setRemaining] = useState(1800);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("Not enabled");
  const [fullscreen, setFullscreen] = useState(false);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const tokenRef = useRef("");
  const streamRef = useRef<MediaStream | null>(null);
  const submittedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const logEventRef = useRef<(type: string, details?: object) => void>(() => {});

  const logEvent = useCallback(
    async (eventType: string, details: object = {}) => {
      if (!tokenRef.current) return;

      try {
        await fetch("/api/innovation/event", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenRef.current}`,
          },
          body: JSON.stringify({ attemptId, eventType, details }),
        });
      } catch {
        console.warn("Could not record exam event:", eventType);
      }
    },
    [attemptId]
  );

  useEffect(() => {
    logEventRef.current = logEvent;
  }, [logEvent]);

  const submitExam = useCallback(async () => {
    if (submittedRef.current || !tokenRef.current) return;

    submittedRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/innovation/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenRef.current}`,
        },
        body: JSON.stringify({ attemptId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        submittedRef.current = false;
        setError(data.message || "Submission failed. Please try again.");
        return;
      }

      setResult(data.result);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    } catch {
      submittedRef.current = false;
      setError("Network error during submission. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }, [attemptId]);

  // Load authenticated attempt and questions.
  useEffect(() => {
    let cancelled = false;

    async function loadExam() {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();

        if (sessionError || !data.session?.access_token) {
          throw new Error("Please sign in to access your examination.");
        }

        tokenRef.current = data.session.access_token;

        const response = await fetch(
          `/api/innovation/questions?attemptId=${encodeURIComponent(attemptId)}`,
          {
            headers: {
              Authorization: `Bearer ${data.session.access_token}`,
            },
            cache: "no-store",
          }
        );

        const payload = await response.json();

        if (!response.ok || !payload.success) {
          throw new Error(payload.message || "Unable to load exam.");
        }

        if (cancelled) return;

        setQuestions(payload.questions);
        setRemaining(payload.attempt.remainingSeconds);

        const restored: Record<string, number> = {};

        for (const answer of payload.savedAnswers ?? []) {
          if (Number.isInteger(answer.selected_option)) {
            restored[answer.question_id] = answer.selected_option;
          }
        }

        setAnswers(restored);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load examination."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadExam();

    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  // Countdown uses the server-provided expiry duration.
  useEffect(() => {
    if (loading || result || remaining <= 0) return;

    const timer = window.setInterval(() => {
      setRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [loading, result, remaining <= 0]);

  useEffect(() => {
    if (!loading && remaining <= 0 && questions.length > 0) {
      submitExam();
    }
  }, [remaining, loading, questions.length, submitExam]);

  // Browser monitoring.
  useEffect(() => {
    if (loading || result) return;

    const onVisibility = () => {
      if (document.hidden) {
        logEventRef.current("tab_hidden", {
          message: "Exam tab became hidden",
        });
      }
    };

    const onBlur = () => {
      logEventRef.current("window_blur");
    };

    const onFullscreen = () => {
      const isFullscreen = Boolean(document.fullscreenElement);
      setFullscreen(isFullscreen);

      if (!isFullscreen) {
        logEventRef.current("fullscreen_exit");
      }
    };

    const onCopy = (event: ClipboardEvent) => {
      event.preventDefault();
      logEventRef.current("copy_attempt");
    };

    const onPaste = (event: ClipboardEvent) => {
      event.preventDefault();
      logEventRef.current("paste_attempt");
    };

    const onCut = (event: ClipboardEvent) => {
      event.preventDefault();
      logEventRef.current("cut_attempt");
    };

    const onContextMenu = (event: MouseEvent) => {
      event.preventDefault();
      logEventRef.current("context_menu");
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("copy", onCopy);
    document.addEventListener("paste", onPaste);
    document.addEventListener("cut", onCut);
    document.addEventListener("contextmenu", onContextMenu);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("cut", onCut);
      document.removeEventListener("contextmenu", onContextMenu);
    };
  }, [loading, result]);

  // Release camera when component unmounts.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function enableCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      streamRef.current = stream;
      setCameraStatus("Camera active");

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      stream.getVideoTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          setCameraStatus("Camera disconnected");
          logEvent("camera_track_ended");
        });
      });
    } catch {
      setCameraStatus("Camera unavailable");
      logEvent("camera_permission_denied");
    }
  }

  async function enterFullscreen() {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      setError("Fullscreen could not be enabled in this browser.");
    }
  }

  async function selectAnswer(optionIndex: number) {
    const question = questions[current];
    if (!question || saving || submittedRef.current) return;

    setAnswers((previous) => ({
      ...previous,
      [question.id]: optionIndex,
    }));

    setSaving(true);

    try {
      const response = await fetch("/api/innovation/answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenRef.current}`,
        },
        body: JSON.stringify({
          attemptId,
          questionId: question.id,
          selectedOption: optionIndex,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        setError(payload.message || "Answer could not be saved.");
      } else {
        setError("");
      }
    } catch {
      setError("Network error. Your answer may not have been saved.");
    } finally {
      setSaving(false);
    }
  }

  function toggleReview() {
    const id = questions[current]?.id;
    if (!id) return;

    setMarked((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  const answeredCount = Object.keys(answers).length;
  const currentQuestion = questions[current];
  const isMarked = currentQuestion
    ? marked.includes(currentQuestion.id)
    : false;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080b12] flex items-center justify-center text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          <p className="text-gray-400">Preparing your examination...</p>
        </div>
      </main>
    );
  }

  if (result) {
    return (
      <main className="min-h-screen bg-[#080b12] px-5 py-16 text-white">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#111827] p-8 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-400">
            STAMPERS · INNOVATION
          </p>
          <h1 className="mt-6 text-3xl font-bold">Examination completed</h1>
          <p className="mt-3 text-gray-400">{result.status === "expired" ? "Your time expired. Your saved answers have been scored." : "Your submission has been received."}</p>

          <div className="my-8 rounded-2xl bg-blue-500/10 p-7">
            <p className="text-sm text-gray-400">Your score</p>
            <p className="mt-2 text-5xl font-bold text-blue-400">
              {result.score}
              <span className="text-2xl text-gray-500"> / {result.totalMarks}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-sm text-gray-400">Correct answers</p>
              <p className="mt-1 text-2xl font-semibold">{result.correctAnswers}</p>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-sm text-gray-400">Answered</p>
              <p className="mt-1 text-2xl font-semibold">{result.answeredQuestions}/{result.totalQuestions}</p>
            </div>
          </div>

          <Link
            href="/innovation/leaderboard"
            className="mt-8 inline-flex w-full justify-center rounded-xl bg-blue-600 px-6 py-4 font-semibold hover:bg-blue-500"
          >
            View leaderboard
          </Link>
        </div>
      </main>
    );
  }

  if (error && questions.length === 0) {
    return (
      <main className="min-h-screen bg-[#080b12] px-6 py-20 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-500/20 bg-red-500/5 p-7">
          <h1 className="text-2xl font-bold">Unable to open examination</h1>
          <p className="mt-4 text-gray-300">{error}</p>
          <Link href="/innovation" className="mt-6 inline-block text-blue-400">
            Back to Innovation
          </Link>
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return (
      <main className="min-h-screen bg-[#080b12] p-10 text-white">
        No questions are available.
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080b12]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-xs tracking-[0.3em] text-blue-400">STAMPERS</p>
            <h1 className="mt-1 text-lg font-bold">INNOVATION Examination</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className={`rounded-xl border px-4 py-2 font-mono text-xl font-bold ${remaining < 300 ? "border-red-500/40 text-red-400" : "border-white/10 text-white"}`}>
              {formatTime(remaining)}
            </div>
            <button
              onClick={enterFullscreen}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm hover:bg-white/10"
            >
              Fullscreen
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-7 lg:grid-cols-[1fr_300px]">
        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-gray-400">Question {current + 1} of {questions.length}</p>
              <div className="mt-2 h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${((current + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>
            <span className="rounded-lg bg-white/5 px-3 py-2 text-sm text-gray-300">
              {currentQuestion.points} {currentQuestion.points === 1 ? "mark" : "marks"}
            </span>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#111827] p-6 sm:p-9">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Question {current + 1}
              </span>
              <button
                onClick={toggleReview}
                className={`rounded-lg border px-3 py-2 text-xs ${isMarked ? "border-amber-400 text-amber-300" : "border-white/15 text-gray-400"}`}
              >
                {isMarked ? "★ Marked for review" : "☆ Mark for review"}
              </button>
            </div>

            <h2 className="mt-7 text-xl font-semibold leading-9 sm:text-2xl">
              {currentQuestion.question}
            </h2>

            <div className="mt-8 space-y-3">
              {currentQuestion.options.map((option, index) => {
                const selected = answers[currentQuestion.id] === index;

                return (
                  <button
                    key={index}
                    disabled={saving || submitting}
                    onClick={() => selectAnswer(index)}
                    className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/30"
                    }`}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                      selected ? "bg-blue-600 text-white" : "bg-white/10 text-gray-300"
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="leading-6 text-gray-200">{option}</span>
                    {selected && <span className="ml-auto text-blue-400">✓</span>}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
              <button
                onClick={() => setCurrent((previous) => Math.max(0, previous - 1))}
                disabled={current === 0}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm disabled:opacity-30"
              >
                ← Previous
              </button>

              <span className="text-xs text-gray-500">
                {saving ? "Saving answer..." : "Answer autosave enabled"}
              </span>

              {current < questions.length - 1 ? (
                <button
                  onClick={() => setCurrent((previous) => Math.min(questions.length - 1, previous + 1))}
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={submitExam}
                  disabled={submitting}
                  className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit examination"}
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
              {error}
            </p>
          )}
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
            <h3 className="font-semibold">Question navigator</h3>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((question, index) => {
                const answered = answers[question.id] !== undefined;
                const review = marked.includes(question.id);

                return (
                  <button
                    key={question.id}
                    onClick={() => setCurrent(index)}
                    className={`relative h-10 rounded-lg text-sm font-semibold ${
                      current === index
                        ? "bg-blue-600 text-white"
                        : answered
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-white/5 text-gray-400"
                    }`}
                  >
                    {index + 1}
                    {review && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 text-xs text-gray-400">
              <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded bg-emerald-400" /> Answered: {answeredCount}</p>
              <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded bg-white/20" /> Unanswered: {questions.length - answeredCount}</p>
              <p><span className="mr-2 inline-block h-2.5 w-2.5 rounded bg-amber-400" /> Marked for review: {marked.length}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
            <h3 className="font-semibold">Camera monitoring</h3>
            <div className="mt-3 aspect-video overflow-hidden rounded-xl bg-black">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Status: {cameraStatus}
            </p>
            <button
              onClick={enableCamera}
              disabled={cameraStatus === "Camera active"}
              className="mt-3 w-full rounded-xl border border-white/15 px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-50"
            >
              {cameraStatus === "Camera active" ? "Camera enabled" : "Enable camera"}
            </button>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              Local camera preview only. Video is not recorded or uploaded by this page.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
            <p className="text-sm font-semibold text-amber-300">Examination notice</p>
            <p className="mt-2 text-xs leading-5 text-gray-400">
              Browser activity may be logged. Keep this exam tab active. Browser monitoring can produce false positives and cannot reliably detect a separate physical device.
            </p>
          </div>

          <button
            onClick={submitExam}
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 px-5 py-4 font-semibold hover:bg-emerald-500 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Finish and submit"}
          </button>
        </aside>
      </div>
    </main>
  );
}
