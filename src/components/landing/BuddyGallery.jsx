"use client";

import { Sparkles } from "lucide-react";

const BUDDIES = [
  {
    name: "Doraemon",
    role: "Hydration & Break Buddy",
    avatar: "/avatars/doraemon.jpg",
  },
  {
    name: "Nobita",
    role: "Study & Focus Partner",
    avatar: "/avatars/nobita.jpg",
  },
  {
    name: "Shinchan",
    role: "Fun & Energy Reminder",
    avatar: "/avatars/shinchan.webp",
  },
  {
    name: "Tom",
    role: "Persistent Task Tracker",
    avatar: "/avatars/tom.jpg",
  },
  {
    name: "Jerry",
    role: "Quick Break Companion",
    avatar: "/avatars/jerry.jpg",
  },
  {
    name: "Courage",
    role: "Loyal Daily Assistant",
    avatar: "/avatars/courage.jpg",
  },
];

export default function BuddyGallery() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {BUDDIES.map((b) => (
        <div
          key={b.name}
          className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <img
            src={b.avatar}
            alt={b.name}
            className={`h-24 w-24 rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-700 ${
              b.name === "Shinchan" || b.name === "Tom"
                ? "object-contain p-1"
                : "object-cover object-top"
            }`}
          />
          <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
            {b.name}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {b.role}
          </p>
        </div>
      ))}

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center dark:border-slate-700 dark:bg-slate-900/40 sm:col-span-2 lg:col-span-2">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Sparkles className="h-7 w-7" />
        </div>
        <h3 className="mt-3 text-base font-bold text-slate-700 dark:text-slate-200">
          More Coming Soon
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          New animated buddies
        </p>
      </div>
    </div>
  );
}
