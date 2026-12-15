"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import TaskBuddy3D from "@/components/TaskBuddy3D";

function OverlayContent() {
  const searchParams = useSearchParams();
  const taskId = searchParams.get("id");
  const title = searchParams.get("title") || "Time for your task!";

  const [showPrompt, setShowPrompt] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reaction, setReaction] = useState("");
  const respondedRef = useRef(false);

  // Show message & buttons after Walk (2.5s) + Drink (3s) = 5.5s
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPrompt(true);
    }, 5500);
    return () => clearTimeout(timer);
  }, []);

  async function handleAction(action) {
    if (respondedRef.current) return;
    respondedRef.current = true;
    setBusy(true);

    if (action === "done") {
      setReaction("Awesome! Great job!");
    } else {
      setReaction("Okay, I will remind you in 5 mins!");
    }

    if (taskId && taskId !== "test") {
      try {
        await fetch(`/api/tasks/${taskId}/respond`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
      } catch (err) {
        console.error("Failed to respond:", err);
      }
    }

    setTimeout(() => {
      window.electronAPI?.closeOverlay?.();
    }, 1200);
  }

  // Auto-snooze if no response within 60 seconds
  useEffect(() => {
    const autoSnooze = setTimeout(() => {
      if (!respondedRef.current) {
        handleAction("snoozed");
      }
    }, 60000);

    return () => clearTimeout(autoSnooze);
  }, [taskId]);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-end bg-transparent p-3 select-none">
      <div className="w-full rounded-3xl border border-sky-200/80 bg-white/95 p-4 shadow-2xl backdrop-blur-md">
        <TaskBuddy3D />

        {reaction ? (
          <div className="mt-3 rounded-2xl bg-sky-50 px-4 py-3 text-center">
            <p className="text-sm font-semibold text-sky-800">{reaction}</p>
          </div>
        ) : showPrompt ? (
          <>
            <div className="mt-1 text-center">
              <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-700">
                Task Buddy Reminder
              </span>
              <h1 className="mt-2 line-clamp-2 text-lg font-bold text-slate-900">
                {title}
              </h1>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => handleAction("done")}
                disabled={busy}
                className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                Haan, pee liya
              </button>
              <button
                onClick={() => handleAction("snoozed")}
                disabled={busy}
                className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50"
              >
                Baad me piyunga
              </button>
            </div>
          </>
        ) : (
          <div className="mt-2 text-center">
            <p className="text-xs font-medium text-slate-500">
              Task Buddy is here...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OverlayPage() {
  return (
    <Suspense fallback={null}>
      <OverlayContent />
    </Suspense>
  );
}
