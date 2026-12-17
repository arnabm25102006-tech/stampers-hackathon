
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type CheckState = "waiting" | "success" | "error";

const LOGO =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/51990-removebg-preview.png";

export default function InnovationCheckPage() {
  const router = useRouter();
  const streamRef = useRef<MediaStream | null>(null);

  const [authLoading, setAuthLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [cameraState, setCameraState] = useState<CheckState>("waiting");
  const [cameraMessage, setCameraMessage] = useState(
    "Camera permission has not been checked."
  );
  const [connectionState, setConnectionState] =
    useState<CheckState>("waiting");
  const [agreed, setAgreed] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;

      if (error || !data.session) {
        setSignedIn(false);
      } else {
        setSignedIn(true);
        setEmail(data.session.user.email ?? "");
      }

      setAuthLoading(false);
    }

    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        setSignedIn(Boolean(session));
        setEmail(session?.user.email ?? "");
      }
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    function updateConnection() {
      setConnectionState(navigator.onLine ? "success" : "error");
    }

    updateConnection();
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);

    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  async function verifyCamera() {
    setError("");
    setCameraState("waiting");
    setCameraMessage("Requesting camera permission...");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Camera access is unavailable. Use an updated browser over HTTPS or localhost."
        );
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      const videoTrack = stream.getVideoTracks()[0];

      if (!videoTrack || videoTrack.readyState !== "live") {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error("No working camera was detected.");
      }

      streamRef.current = stream;
      setCameraState("success");
      setCameraMessage("Camera permission granted. Camera is working.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to access your camera.";

      setCameraState("error");
      setCameraMessage(message);
    }
  }

  async function startExam() {
    setError("");

    if (!signedIn) {
      setError("Please sign in using your STAMPERS account first.");
      return;
    }

    if (cameraState !== "success") {
      setError("Please complete the camera check first.");
      return;
    }

    if (!navigator.onLine) {
      setError("Please reconnect to the internet.");
      return;
    }

    if (!agreed) {
      setError("Please accept the competition rules before continuing.");
      return;
    }

    setStarting(true);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session?.access_token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch("/api/innovation/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.attempt?.id) {
        throw new Error(
          result.message || "Unable to start your examination."
        );
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      router.push(`/innovation/exam/${result.attempt.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setStarting(false);
    }
  }

  const checks = [
    {
      title: "Internet connection",
      description:
        connectionState === "success"
          ? "Your device is connected to the internet."
          : connectionState === "error"
            ? "You appear to be offline."
            : "Checking network connection...",
      state: connectionState,
      icon: "⌁",
    },
    {
      title: "STAMPERS account",
      description: authLoading
        ? "Verifying your participant session..."
        : signedIn
          ? `Authenticated${email ? ` · ${email}` : ""}`
          : "Sign in to your STAMPERS participant account.",
      state: authLoading ? "waiting" : signedIn ? "success" : "error",
      icon: "◈",
    },
    {
      title: "Camera verification",
      description: cameraMessage,
      state: cameraState,
      icon: "◎",
    },
  ] as const;

  function statusStyle(state: CheckState) {
    if (state === "success") {
      return {
        border: "border-emerald-400/25",
        icon: "bg-emerald-400/10 text-emerald-300",
        label: "VERIFIED",
        labelStyle: "text-emerald-300",
      };
    }

    if (state === "error") {
      return {
        border: "border-rose-400/25",
        icon: "bg-rose-400/10 text-rose-300",
        label: "ACTION REQUIRED",
        labelStyle: "text-rose-300",
      };
    }

    return {
      border: "border-violet-400/20",
      icon: "bg-violet-400/10 text-violet-300",
      label: "PENDING",
      labelStyle: "text-violet-300",
    };
  }

  const completedChecks = checks.filter(
    (check) => check.state === "success"
  ).length;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05050b] text-white">
      <style>{`
        @keyframes pulseGlow {
          0%, 100% { opacity: .35; transform: scale(.95); }
          50% { opacity: .8; transform: scale(1.05); }
        }
        @keyframes scanLine {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(500%); }
        }
        @keyframes entrance {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .check-glow { animation: pulseGlow 4s ease-in-out infinite; }
        .check-entrance { animation: entrance .7s ease-out both; }
        .check-grid {
          background-image:
            linear-gradient(rgba(139,92,246,.045) 1px, transparent 1px),
            linear-gradient(90deg,rgba(139,92,246,.045) 1px, transparent 1px);
          background-size: 38px 38px;
        }
      `}</style>

      {/* Background */}
      <div className="check-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 top-60 h-96 w-96 rounded-full bg-blue-600/15 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-[1450px] px-4 sm:px-7 lg:px-10">

        {/* HEADER */}
        <header className="flex items-center justify-between border-b border-white/[0.08] py-5">
          <Link href="/innovation" className="flex items-center gap-3">
            <Image
              src={LOGO}
              alt="STAMPERS"
              width={155}
              height={50}
              priority
              className="h-10 w-auto object-contain"
            />
            <span className="hidden border-l border-white/15 pl-3 text-[9px] font-bold tracking-[0.25em] text-gray-500 sm:block">
              INNOVATION ARENA
            </span>
          </Link>

          <Link
            href="/innovation/rules"
            className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-gray-300 transition hover:border-violet-400/40 hover:text-white"
          >
            RULES & GUIDELINES ↗
          </Link>
        </header>

        {/* MAIN */}
        <section className="check-entrance grid items-start gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-12 lg:py-12">

          {/* LEFT: VISUAL PANEL */}
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
              <span className="text-[9px] font-black tracking-[0.25em] text-violet-200">
                PRE-EXAMINATION PROTOCOL
              </span>
            </div>

            <p className="mt-8 text-xs font-semibold tracking-[0.35em] text-gray-500">
              STAMPERS™ PRESENTS
            </p>

            <h1 className="mt-5 text-5xl font-black leading-[.95] tracking-[-0.06em] sm:text-7xl xl:text-8xl">
              READY
              <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
                TO THINK?
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
              The arena is waiting. Verify your identity, connection and
              camera before entering the STAMPERS Innovation Challenge.
            </p>

            {/* IMAGE PANEL */}
            <div className="relative mt-10 min-h-[260px] overflow-hidden rounded-2xl border border-violet-400/20 bg-[#0c0918] shadow-[0_0_60px_rgba(124,58,237,.12)] sm:min-h-[350px]">
              <Image
                src="https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/6t4-aiIK8CBr5Fev_s6yTQ4j201qduHsuvs9mMni9T8iTjtDoNtR36J79I0t-32ouLE6aRXDeOfEtFFKT5amQtx2dOHiM_6_YZEjfqsMiKKmafwNkrQ8dA8OSTQQpu8nELTahV3i2Kp_Pj9Loq9JDAN_Hav-G-px2YzICFOWldc7aB4gWaHDFH3bYWBbtSt-.jpeg"
                alt="STAMPERS Innovation futuristic gaming environment"
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05050b] via-transparent to-black/10" />

              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                <p className="text-[9px] font-bold tracking-[0.3em] text-violet-300">
                  SYSTEM INITIALIZATION
                </p>
                <h2 className="mt-2 text-xl font-black sm:text-2xl">
                  YOUR NEXT LEVEL STARTS HERE.
                </h2>
                <p className="mt-2 text-xs text-gray-300">
                  THINK. SOLVE. COMPETE.
                </p>
              </div>
            </div>

            {/* STATS */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["30", "QUESTIONS"],
                ["30 MIN", "DURATION"],
                ["01", "ATTEMPT"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/10 bg-white/[0.035] p-4"
                >
                  <p className="text-xl font-black sm:text-2xl">{value}</p>
                  <p className="mt-2 text-[9px] font-bold tracking-widest text-gray-500">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center gap-3 text-[10px] font-bold tracking-[0.25em] text-gray-500">
              <span className="h-px w-9 bg-violet-400" />
              INTELLIGENCE IS YOUR ADVANTAGE
            </div>
          </div>

          {/* RIGHT: SYSTEM CHECK */}
          <div className="relative">
            <div className="check-glow pointer-events-none absolute -inset-4 rounded-[35px] bg-violet-600/10 blur-2xl" />

            <div className="relative rounded-3xl border border-violet-400/20 bg-[#0b0b15]/95 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-7">

              {/* PANEL HEADER */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-black tracking-[0.3em] text-violet-300">
                    DEVICE AUTHENTICATION
                  </p>
                  <h2 className="mt-3 text-2xl font-black tracking-tight">
                    SYSTEM CHECK<span className="text-violet-400">.</span>
                  </h2>
                  <p className="mt-2 text-xs leading-6 text-gray-500">
                    Complete every verification to unlock your examination.
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-2xl text-violet-300">
                  ◈
                </div>
              </div>

              {/* PROGRESS */}
              <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-widest text-gray-400">
                    VERIFICATION PROGRESS
                  </span>
                  <span className="text-xs font-black text-violet-300">
                    {completedChecks}/3
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  {checks.map((check) => (
                    <div
                      key={check.title}
                      className={`h-1.5 flex-1 rounded-full transition-all ${
                        check.state === "success"
                          ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.5)]"
                          : check.state === "error"
                            ? "bg-rose-400"
                            : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* CHECK ITEMS */}
              <div className="mt-5 space-y-3">
                {checks.map((check) => {
                  const style = statusStyle(check.state);

                  return (
                    <div
                      key={check.title}
                      className={`rounded-xl border ${style.border} bg-white/[0.025] p-4 transition duration-300 hover:bg-white/[0.045]`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${style.icon}`}
                        >
                          {check.state === "success"
                            ? "✓"
                            : check.state === "error"
                              ? "!"
                              : check.icon}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-xs font-bold text-white">
                              {check.title}
                            </h3>
                            <span
                              className={`text-[8px] font-black tracking-widest ${style.labelStyle}`}
                            >
                              {style.label}
                            </span>
                          </div>

                          <p className="mt-2 break-words text-[11px] leading-5 text-gray-500">
                            {check.description}
                          </p>

                          {check.title === "Camera verification" && (
                            <button
                              type="button"
                              onClick={verifyCamera}
                              className="mt-4 rounded-lg border border-violet-400/30 bg-violet-500/10 px-4 py-2.5 text-[10px] font-bold text-violet-200 transition hover:bg-violet-500/20"
                            >
                              {cameraState === "success"
                                ? "TEST CAMERA AGAIN ↻"
                                : cameraState === "waiting"
                                  ? "GRANT CAMERA ACCESS →"
                                  : "RETRY CAMERA CHECK ↻"}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* SIGN IN */}
              {!authLoading && !signedIn && (
                <div className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
                  <p className="text-xs font-bold text-amber-200">
                    AUTHENTICATION REQUIRED
                  </p>
                  <p className="mt-2 text-[11px] leading-5 text-gray-400">
                    Sign in with your existing STAMPERS participant account.
                  </p>
                  <Link
                    href="/account/login"
                    className="mt-3 inline-flex rounded-lg bg-amber-200 px-4 py-2.5 text-[10px] font-black text-black transition hover:bg-amber-100"
                  >
                    SIGN IN TO STAMPERS →
                  </Link>
                </div>
              )}

              {/* AGREEMENT */}
              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-violet-500"
                  />
                  <span className="text-[11px] leading-6 text-gray-400">
                    I have read and understood the INNOVATION Competition
                    Rules. I agree to participate fairly and understand
                    the camera and browser monitoring disclosures.
                  </span>
                </label>
              </div>

              {/* ERROR */}
              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-xs leading-6 text-rose-200"
                >
                  {error}
                </div>
              )}

              {/* START BUTTON */}
              <button
                type="button"
                onClick={startExam}
                disabled={
                  starting ||
                  authLoading ||
                  !signedIn ||
                  cameraState !== "success" ||
                  connectionState !== "success" ||
                  !agreed
                }
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-blue-600 px-5 py-4 text-xs font-black tracking-widest shadow-[0_0_30px_rgba(139,92,246,.2)] transition hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(139,92,246,.4)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
              >
                {starting
                  ? "INITIALIZING EXAMINATION..."
                  : "ENTER THE ARENA"}
                {!starting && <span>→</span>}
              </button>

              <p className="mt-4 text-center text-[9px] leading-5 text-gray-600">
                Your attempt begins only after the server accepts your start
                request. Browser checks cannot guarantee detection of every
                form of misconduct.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.08] py-7 text-center sm:flex-row sm:text-left">
          <p className="text-[9px] tracking-widest text-gray-600">
            © {new Date().getFullYear()} STAMPERS™. ALL RIGHTS RESERVED.
          </p>
          <p className="text-[9px] font-bold tracking-[0.25em] text-violet-300/60">
            THINK. BUILD. COMPETE.
          </p>
        </footer>
      </div>
    </main>
  );
}
