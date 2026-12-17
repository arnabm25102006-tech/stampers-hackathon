"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type CheckState = "waiting" | "success" | "error";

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

  const [connectionState, setConnectionState] = useState<CheckState>("waiting");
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
      setConnectionState(
        navigator.onLine ? "success" : "error"
      );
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

      // Release the system-check camera stream.
      // ExamClient will request camera access for the examination.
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

  function StatusRow({
    title,
    description,
    state,
  }: {
    title: string;
    description: string;
    state: CheckState;
  }) {
    return (
      <div className="flex items-start gap-4 bg-[#141923] border border-white/10 rounded-xl p-5">
        <span
          className={`text-xl ${
            state === "success"
              ? "text-green-400"
              : state === "error"
              ? "text-red-400"
              : "text-blue-400"
          }`}
        >
          {state === "success" ? "✓" : state === "error" ? "!" : "○"}
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="text-sm text-gray-400 mt-1">{description}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b13] text-white px-5 py-12">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/innovation/rules"
          className="text-blue-400 text-sm hover:text-blue-300"
        >
          ← Review Competition Rules
        </Link>

        <h1 className="text-4xl font-bold mt-8">System Check</h1>
        <p className="text-gray-400 mt-3">
          Verify your account and device before starting the competition.
        </p>

        <div className="space-y-4 mt-10">
          <StatusRow
            title="Internet connection"
            description={
              connectionState === "success"
                ? "Your browser reports an active network connection."
                : "You appear to be offline."
            }
            state={connectionState}
          />

          <StatusRow
            title="STAMPERS account"
            description={
              authLoading
                ? "Checking your login session..."
                : signedIn
                ? `Signed in${email ? ` as ${email}` : ""}`
                : "You are not signed in."
            }
            state={
              authLoading
                ? "waiting"
                : signedIn
                ? "success"
                : "error"
            }
          />

          <div className="bg-[#141923] border border-white/10 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">Working webcam</h2>
                <p className="text-sm text-gray-400 mt-1">
                  {cameraMessage}
                </p>
              </div>
              <span
                className={
                  cameraState === "success"
                    ? "text-green-400"
                    : cameraState === "error"
                    ? "text-red-400"
                    : "text-blue-400"
                }
              >
                {cameraState === "success"
                  ? "✓"
                  : cameraState === "error"
                  ? "!"
                  : "○"}
              </span>
            </div>

            <button
              type="button"
              onClick={verifyCamera}
              className="mt-5 rounded-lg bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-semibold transition"
            >
              {cameraState === "success"
                ? "Check Camera Again"
                : "Test Camera"}
            </button>
          </div>
        </div>

        {!authLoading && !signedIn && (
          <div className="mt-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-5">
            <p className="text-yellow-300 font-semibold">
              Sign in required
            </p>
            <p className="text-gray-300 text-sm mt-2">
              Use your existing STAMPERS participant account to enter the exam.
            </p>
            <Link
              href="/account/login"
              className="inline-block mt-4 bg-blue-600 hover:bg-blue-500 rounded-lg px-5 py-3 font-semibold"
            >
              Sign in to STAMPERS →
            </Link>
          </div>
        )}

        <div className="mt-8 rounded-xl border border-white/10 bg-[#111620] p-5">
          <label className="flex gap-3 items-start cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 accent-blue-500"
            />
            <span className="text-sm text-gray-300 leading-6">
              I have read and understood the INNOVATION Competition Rules.
              I agree to participate fairly and understand the camera and
              browser monitoring disclosures.
            </span>
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300 text-sm"
          >
            {error}
          </div>
        )}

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
          className="mt-8 w-full rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed py-4 font-bold transition"
        >
          {starting
            ? "Starting Examination..."
            : "Complete Checks & Start Examination →"}
        </button>

        <p className="text-xs text-gray-500 text-center mt-4">
          Your examination attempt begins only after the server accepts your
          start request. The current browser checks cannot guarantee detection
          of every form of cheating.
        </p>
      </div>
    </main>
  );
}
