"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock } from "lucide-react";

const TASKS = [
  {
    id: "lunch",
    label: "Lunch Break",
    emoji: "🍱",
    src: "/clips/shinchan/lunch.mp4",
    prompt: "Lunch time! Step away and eat well.",
  },
  {
    id: "water",
    label: "Water Drinking",
    emoji: "💧",
    src: "/clips/jerry/water.mp4",
    prompt: "Time for a glass of water!",
  },
  {
    id: "tea",
    label: "Tea Time",
    emoji: "☕",
    src: "/clips/doraemon/tea.mp4",
    prompt: "Take a warm tea break and relax.",
  },
  {
    id: "rest",
    label: "Rest Time",
    emoji: "🛋️",
    src: "/clips/nobita/rest.mp4",
    prompt: "Rest your eyes and stretch gently.",
  },
];

export default function HeroDemo() {
  const [activeTask, setActiveTask] = useState(TASKS[0]);
  const [reaction, setReaction] = useState("");
  const [canvasReady, setCanvasReady] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    setCanvasReady(false);
    setReaction("");
    const vid = videoRef.current;
    if (vid) {
      const skipIntro =
        activeTask.src.includes("doraemon") || activeTask.src.includes("shinchan");
      vid.currentTime = skipIntro ? 1.2 : 0;
      vid.play().catch(() => {});
    }
  }, [activeTask]);

  // Live Green Screen (Chroma Key) removal so Tom floats transparently
  useEffect(() => {
    const vid = videoRef.current;
    const canvas = canvasRef.current;
    if (!vid || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let rafId = null;

    function renderFrame() {
      if (vid.readyState >= 2 && vid.videoWidth > 0) {
        const skipIntro =
          activeTask.src.includes("doraemon") || activeTask.src.includes("shinchan");
        if (skipIntro && vid.currentTime < 1.2) {
          vid.currentTime = 1.2;
        } else {
          if (
            canvas.width !== vid.videoWidth ||
            canvas.height !== vid.videoHeight
          ) {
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
  }, [activeTask]);

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center">
      {/* Preload all tab videos for instant switching */}
      <div className="hidden" aria-hidden="true">
        {TASKS.map((t) => (
          <video key={t.id} src={t.src} preload="auto" muted playsInline />
        ))}
      </div>
      {/* Task Switcher Pills */}
      <div className="mb-3 flex flex-wrap justify-center gap-1.5">
        {TASKS.map((t) => {
          const isSel = activeTask.id === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTask(t)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                isSel
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/25"
                  : "border border-slate-200 bg-white/80 text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-teal-800 dark:hover:bg-teal-950/60 dark:hover:text-teal-300"
              }`}
            >
              {t.emoji} {t.label}
            </button>
          );
        })}
      </div>

      {/* Soft Glow Behind Transparent Character */}
      <div className="pointer-events-none absolute top-20 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />

      {/* Transparent Floating Character (No Box!) */}
      <div className="relative z-10 -mb-6 h-64 w-52">
        <video
          ref={videoRef}
          src={activeTask.src}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="hidden"
        />
        <canvas
          key={activeTask.id}
          ref={canvasRef}
          className={`h-full w-full object-contain drop-shadow-2xl transition-opacity duration-200 ${
            canvasReady ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* Floating Glassmorphic Prompt Card */}
      <div className="relative z-20 w-full max-w-xs rounded-3xl border border-slate-200/80 bg-white/90 p-4 shadow-2xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <p className="text-center text-sm font-bold text-slate-800 dark:text-white">
          {reaction || activeTask.prompt}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setReaction("Awesome! Streak updated.")}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 hover:text-white"
          >
            <Check className="h-3.5 w-3.5" />
            Yes, done
          </button>
          <button
            type="button"
            onClick={() => setReaction("Snoozed for 5 minutes.")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-teal-800 dark:hover:bg-teal-950/60 dark:hover:text-teal-300"
          >
            <Clock className="h-3.5 w-3.5" />
            Later
          </button>
        </div>
      </div>
    </div>
  );
}
