"use client";

import { useEffect, useState } from "react";

function formatRemaining(ms) {
  if (ms <= 0) return "Due now";
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (days > 0) return `${days}d ${hrs}h left`;
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  if (mins > 0) return `${mins}m left`;
  return `${totalSec}s left`;
}

function getTaskProgress(task, now) {
  if (!task.nextTriggerAt || task.status === "paused") return null;
  const end = new Date(task.nextTriggerAt).getTime();
  if (Number.isNaN(end)) return null;

  let start;
  if (task.intervalMinutes) {
    const intervalMs = task.intervalMinutes * 60 * 1000;
    const base = end - intervalMs;
    const elapsed = (((now - base) % intervalMs) + intervalMs) % intervalMs;
    const pct = Math.min(100, Math.max(0, Math.round((elapsed / intervalMs) * 100)));
    const remaining = formatRemaining(intervalMs - elapsed);
    return { pct, remaining };
  }

  start = task.lastTriggeredAt
    ? new Date(task.lastTriggeredAt).getTime()
    : task.createdAt
    ? new Date(task.createdAt).getTime()
    : end - 24 * 60 * 60 * 1000;

  const total = Math.max(end - start, 1000);
  const pct = Math.min(100, Math.max(0, Math.round(((now - start) / total) * 100)));
  const remaining = formatRemaining(end - now);
  return { pct, remaining };
}

export default function TaskList({
  tasks,
  loading,
  error,
  onRetry,
  onEdit,
  onTogglePause,
  onDelete,
  busyId,
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/30">
        <p className="text-sm font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
        <button
          onClick={onRetry}
          className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          No reminders in this view
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Click &ldquo;+ New Reminder&rdquo; above to schedule your next task.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tasks.map((task) => {
        const isPaused = task.status === "paused";
        const isBusy = busyId === task._id;
        const categoryName = task.categoryId?.name;
        const character = task.characterId;
        const localTime = new Date(task.remindAt).toLocaleString([], {
          dateStyle: "medium",
          timeStyle: "short",
        });

        return (
          <div
            key={task._id}
            className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-slate-900 ${
              isPaused
                ? "border-amber-200/80 opacity-75 dark:border-amber-900/40"
                : "border-slate-200/80 dark:border-slate-800"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                  {task.title}
                </h3>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                    isPaused
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  }`}
                >
                  {task.status}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {character?.name && (
                  <div className="flex flex-col items-center gap-1">
                    {character.avatar?.startsWith("/") ? (
                      <div className="h-20 w-20 overflow-hidden rounded-full ring-2 ring-slate-200 dark:ring-slate-700">
                        <img
                          src={character.avatar}
                          alt={character.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    ) : (
                      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl dark:bg-slate-800">
                        {character.avatar}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {character.name}
                    </span>
                  </div>
                )}
                {categoryName && (
                  <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {categoryName}
                  </span>
                )}
                {task.intervalMinutes && (
                  <span className="rounded-lg bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                    Every {task.intervalMinutes} min
                  </span>
                )}
              </div>

              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                Next: {localTime}
              </p>

              {(() => {
                if (task.status === "paused" || !task.remindAt) return null;
                const end = new Date(task.remindAt).getTime();
                if (Number.isNaN(end)) return null;

                let pct = 0;
                let remaining = "";
                const isSnoozed = task.status === "snoozed";

                if (isSnoozed) {
                  const snoozeMs = 5 * 60 * 1000;
                  const remainingMs = Math.max(0, end - now);
                  const elapsed = Math.max(0, snoozeMs - remainingMs);
                  pct = Math.min(100, Math.max(0, Math.round((elapsed / snoozeMs) * 100)));
                  remaining = `Snooze: ${formatRemaining(remainingMs)}`;
                } else if (task.intervalMinutes) {
                  const intervalMs = task.intervalMinutes * 60 * 1000;
                  const remainingMs = Math.max(0, end - now);
                  const elapsed = Math.max(0, intervalMs - remainingMs);
                  pct = Math.min(100, Math.max(0, Math.round((elapsed / intervalMs) * 100)));
                  remaining = formatRemaining(remainingMs);
                } else {
                  const start = task.lastTriggeredAt
                    ? new Date(task.lastTriggeredAt).getTime()
                    : task.createdAt
                    ? new Date(task.createdAt).getTime()
                    : end - 24 * 60 * 60 * 1000;
                  const total = Math.max(end - start, 1000);
                  pct = Math.min(100, Math.max(0, Math.round(((now - start) / total) * 100)));
                  remaining = formatRemaining(end - now);
                }

                return (
                  <div className="mt-2.5">
                    <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span>{remaining}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isSnoozed
                            ? "bg-gradient-to-r from-amber-500 to-orange-500"
                            : "bg-gradient-to-r from-teal-500 to-sky-500"
                        }`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                onClick={() => onEdit(task)}
                disabled={isBusy}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Edit
              </button>
              <button
                onClick={() => onTogglePause(task)}
                disabled={isBusy}
                className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
              >
                {isPaused ? "Resume" : "Pause"}
              </button>
              <button
                onClick={() => onDelete(task._id)}
                disabled={isBusy}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
