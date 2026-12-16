"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

function detectLang(text) {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0A80-\u0AFF]/.test(text)) return "gu";
  return "en";
}

const REACTIONS = {
  en: {
    done: "Wonderful! Taking care of yourself is the best gift. Keep shining! 🌟",
    snoozed: "No worries! I'll gently remind you again in 5 minutes. Take care! 💛",
  },
  hi: {
    done: "बहुत बढ़िया! अपना ख्याल रखना सबसे बड़ी बात है, ऐसे ही मुस्कुराते रहिए! 🌟",
    snoozed: "कोई बात नहीं! मैं 5 मिनट बाद फिर से प्यार से याद दिला दूंगा। अपना ध्यान रखिए! 💛",
  },
  gu: {
    done: "ખૂબ સરસ! તમારી સંભાળ રાખવી એ જ સૌથી મોટી ભેટ છે. હંમેશા ખુશ રહો! 🌟",
    snoozed: "કોઈ વાંધો નહીં! હું 5 મિનિટ પછી ફરીથી પ્રેમથી યાદ અપાવીશ. કાળજી રાખજો! 💛",
  },
};

function ReminderPopupContent() {
  const searchParams = useSearchParams();
  const taskId = searchParams.get("taskId") || "test";
  const title = searchParams.get("title") || "Time for your reminder!";
  const videoSrc = searchParams.get("video") || "/clips/doraemon/water.mp4";
  const doneLabel = searchParams.get("doneLabel") || "Pee liya";
  const snoozeLabel = searchParams.get("snoozeLabel") || "Baad me";

  const lang = detectLang(title);
  const displayDoneLabel =
    lang === "hi"
      ? "हाँ, हो गया!"
      : lang === "gu"
      ? "હા, થઈ ગયું!"
      : "Yes, Done!";
  const displaySnoozeLabel =
    lang === "hi"
      ? "बाद में याद दिलाना"
      : lang === "gu"
      ? "પછી યાદ અપાવો"
      : "Remind Later";

  // State machine: "asking" (turant message + buttons) -> "closing"
  const [activeVideoSrc, setActiveVideoSrc] = useState(videoSrc);
  const [canvasReady, setCanvasReady] = useState(false);
  const [popupStyle, setPopupStyle] = useState({
    fontColor: "#1e293b",
    fontFamily: "sans",
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.data) {
          setPopupStyle({
            fontColor: d.data.popupFontColor || "#1e293b",
            fontFamily: d.data.popupFontFamily || "sans",
          });
        }
      })
      .catch(() => {});
  }, []);
  // State machine: "asking" (turant message + buttons) -> "closing"
  const [stage, setStage] = useState("asking");
  const [reaction, setReaction] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const respondedRef = useRef(false);
  const isMp4 = activeVideoSrc.toLowerCase().endsWith(".mp4");

  // Transparent html/body background for Electron overlay
  useEffect(() => {
    document.documentElement.style.setProperty("background", "transparent", "important");
    document.body.style.setProperty("background", "transparent", "important");
  }, []);

  // Gentle notification chime on popup open
  useEffect(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.12;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
    } catch {
      // Ignore audio autoplay blocks
    }
  }, []);

  // Video autoplay on mount (skip initial white-bg frames on .mp4)
  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = isMp4 ? 1.2 : 0;
      vid.play().catch((err) => console.error("Video play error:", err));
    }
  }, [activeVideoSrc, isMp4]);

  // Live Green Screen (Chroma Key) removal for .mp4 videos
  useEffect(() => {
    if (!isMp4) return;
    const vid = videoRef.current;
    const canvas = canvasRef.current;
    if (!vid || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let rafId = null;

    function renderFrame() {
      if (vid.readyState >= 2 && vid.videoWidth > 0) {
        if (vid.currentTime < 1.2) {
          vid.currentTime = 1.2;
        } else {
          if (canvas.width !== vid.videoWidth || canvas.height !== vid.videoHeight) {
            canvas.width = vid.videoWidth;
            canvas.height = vid.videoHeight;
          }
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
          const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = frame.data;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // Remove green-screen pixels cleanly
            if (g > 85 && g > r * 1.15 && g > b * 1.15) {
              data[i + 3] = 0;
            }
          }
          ctx.putImageData(frame, 0, 0);
          setCanvasReady(true);
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    }

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isMp4, activeVideoSrc]);

  const handleResponse = useCallback(
    async (action) => {
      if (respondedRef.current) return;
      respondedRef.current = true;

      window.paaniBuddy?.setIgnoreMouse?.(true);

      if (taskId && taskId !== "test") {
        try {
          const res = await fetch(`/api/tasks/${taskId}/respond`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action }),
          });
          if (!res.ok) {
            console.error("Respond API failed with status:", res.status);
          }
        } catch (err) {
          console.error("Respond API error:", err);
        }
      }

      window.paaniBuddy?.closePopup?.();
      if (typeof window !== "undefined" && window.parent !== window) {
        window.parent.postMessage({ type: "TASK_BUDDY_CLOSE" }, "*");
      }
    },
    [taskId]
  );

  // 60 second tak jawab na mile to snoozed maano
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!respondedRef.current) {
        handleResponse("snoozed");
      }
    }, 60000);

    return () => clearTimeout(timer);
  }, [handleResponse]);

  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-end overflow-hidden bg-transparent p-2.5 select-none">
      {/* Soft glow behind the character */}
      <div className="pointer-events-none absolute bottom-28 h-44 w-44 rounded-full bg-sky-400/25 blur-2xl" />

      {/* Character positioned right on top of the card */}
      <div className="relative z-10 -mb-5 h-60 w-48 shrink-0 sm:h-72 sm:w-56">
        <video
          ref={videoRef}
          src={activeVideoSrc}
          preload="auto"
          muted
          playsInline
          onError={() => {
            if (activeVideoSrc !== "/clips/doraemon/water.mp4") {
              setActiveVideoSrc("/clips/doraemon/water.mp4");
            }
          }}
          className={`pointer-events-none h-full w-full object-contain drop-shadow-2xl ${
            isMp4 ? "hidden" : ""
          }`}
        />
        {isMp4 && (
          <canvas
            key={activeVideoSrc}
            ref={canvasRef}
            className={`pointer-events-none h-full w-full object-contain drop-shadow-2xl transition-opacity duration-150 ${
              canvasReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>

      {/* Card stays anchored below character in both asking & closing stages */}
      {stage === "asking" && (
        <div
          onMouseEnter={() => window.paaniBuddy?.setIgnoreMouse?.(false)}
          onMouseLeave={() => window.paaniBuddy?.setIgnoreMouse?.(true)}
          className="animate-slide-in relative z-20 mx-auto w-full max-w-sm rounded-3xl border border-sky-100 bg-white/95 px-4 pb-4 pt-5 shadow-2xl backdrop-blur-md"
        >
          <div className="mb-1.5 flex items-center justify-center">
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-600 ring-1 ring-sky-200/70">
              Task Buddy
            </span>
          </div>
          <p
            style={{ color: popupStyle.fontColor }}
            className={`text-center text-sm font-bold leading-snug ${
              popupStyle.fontFamily === "serif"
                ? "font-serif"
                : popupStyle.fontFamily === "mono"
                ? "font-mono"
                : "font-sans"
            }`}
          >
            {title}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => handleResponse("done")}
              className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:from-emerald-600 hover:to-teal-700 active:scale-95"
            >
              {displayDoneLabel}
            </button>
            <button
              onClick={() => handleResponse("snoozed")}
              className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 active:scale-95"
            >
              {displaySnoozeLabel}
            </button>
          </div>
        </div>
      )}

      {stage === "closing" && reaction && (
        <div className="animate-slide-in relative z-20 mx-auto w-full max-w-sm rounded-3xl border border-sky-100 bg-white/95 px-4 py-4 text-center shadow-2xl backdrop-blur-md">
          <p className="text-xs font-bold leading-relaxed text-sky-700">
            {reaction}
          </p>
        </div>
      )}
    </div>
  );
}

export default function ReminderPage() {
  return (
    <Suspense fallback={null}>
      <ReminderPopupContent />
    </Suspense>
  );
}
