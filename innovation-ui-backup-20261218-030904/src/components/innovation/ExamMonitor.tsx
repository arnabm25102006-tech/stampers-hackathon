"use client";

import { useEffect, useRef, useState } from "react";

type ExamMonitorProps = {
  attemptId: string;
  accessToken: string;
};

export default function ExamMonitor({
  attemptId,
  accessToken,
}: ExamMonitorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState<
    "checking" | "active" | "unavailable"
  >("checking");

  useEffect(() => {
    let mounted = true;

    const reportEvent = async (
      eventType: string,
      details: Record<string, unknown> = {}
    ) => {
      try {
        await fetch("/api/innovation/event", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            attemptId,
            eventType,
            details,
          }),
          keepalive: true,
        });
      } catch (error) {
        console.error("Unable to report exam event:", error);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        void reportEvent("tab_hidden");
      }
    };

    const handleBlur = () => {
      void reportEvent("window_blur");
    };

    const handleCopy = () => {
      void reportEvent("copy_attempt");
    };

    const handlePaste = () => {
      void reportEvent("paste_attempt");
    };

    const handleCut = () => {
      void reportEvent("cut_attempt");
    };

    const handleContextMenu = () => {
      void reportEvent("context_menu");
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    document.addEventListener("cut", handleCut);
    document.addEventListener("contextmenu", handleContextMenu);

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access is not supported.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }

        setCameraStatus("active");

        stream.getVideoTracks().forEach((track) => {
          track.addEventListener("ended", () => {
            if (mounted) {
              setCameraStatus("unavailable");
              void reportEvent("camera_track_ended");
            }
          });
        });
      } catch (error) {
        if (!mounted) return;

        setCameraStatus("unavailable");

        const errorName =
          error instanceof DOMException ? error.name : "UnknownError";

        void reportEvent(
          errorName === "NotAllowedError"
            ? "camera_permission_denied"
            : "camera_unavailable",
          { error: errorName }
        );
      }
    };

    void startCamera();

    return () => {
      mounted = false;

      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("contextmenu", handleContextMenu);

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [attemptId, accessToken]);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/80 p-3">
      <div className="relative h-12 w-16 overflow-hidden rounded-lg bg-slate-800">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full object-cover"
        />
        {cameraStatus === "checking" && (
          <div className="absolute inset-0 flex items-center justify-center text-[9px] text-slate-300">
            Checking
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold text-white">Camera monitoring</p>
        <p
          className={`mt-1 text-xs ${
            cameraStatus === "active"
              ? "text-emerald-400"
              : cameraStatus === "checking"
                ? "text-amber-400"
                : "text-red-400"
          }`}
        >
          {cameraStatus === "active"
            ? "Camera active"
            : cameraStatus === "checking"
              ? "Checking camera..."
              : "Camera unavailable"}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            cameraStatus === "active"
              ? "bg-emerald-400"
              : cameraStatus === "checking"
                ? "bg-amber-400"
                : "bg-red-400"
          }`}
        />
        <span className="text-[10px] text-slate-400">MONITOR</span>
      </div>
    </div>
  );
}
