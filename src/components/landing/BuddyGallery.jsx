"use client";

import { Cat, Dog, Sparkles, User, UserRound } from "lucide-react";

const BUDDIES = [
  {
    name: "Dog",
    role: "Loyal Hydration Buddy",
    icon: Dog,
    clip: "/clips/clip1-drink.webm",
    accent: "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300",
  },
  {
    name: "Cat",
    role: "Calm Break Companion",
    icon: Cat,
    clip: null,
    accent: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    name: "Woman",
    role: "Mindful Focus Coach",
    icon: UserRound,
    clip: null,
    accent: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  },
  {
    name: "Man",
    role: "Daily Routine Partner",
    icon: User,
    clip: null,
    accent: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
];

export default function BuddyGallery() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {BUDDIES.map((b) => {
        const Icon = b.icon;
        return (
          <div
            key={b.name}
            className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl ${b.accent}`}
            >
              <Icon className="h-8 w-8" />
            </div>
            <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
              {b.name}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {b.role}
            </p>
          </div>
        );
      })}

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center dark:border-slate-700 dark:bg-slate-900/40">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Sparkles className="h-7 w-7" />
        </div>
        <h3 className="mt-3 text-base font-bold text-slate-700 dark:text-slate-200">
          More Coming Soon
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          New original buddies
        </p>
      </div>
    </div>
  );
}
