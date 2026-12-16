"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

const CHARACTERS = [
  { name: "Doraemon", img: "/avatars/doraemon.jpg" },
  { name: "Courage", img: "/avatars/courage.jpg" },
  { name: "Nobita", img: "/avatars/nobita.jpg" },
  { name: "Shinchan", img: "/avatars/shinchan.webp" },
  { name: "Tom", img: "/avatars/tom.jpg" },
  { name: "Jerry", img: "/avatars/jerry.jpg" },
];

const FEATURES = [
  {
    icon: "🎬",
    title: "Animated Character Popups",
    desc: "Your favorite characters pop up right on your desktop or mobile screen to remind you.",
  },
  {
    icon: "⏱️",
    title: "Custom HH:MM:SS & Weekdays",
    desc: "Set intervals down to the second and pick exact Monday–Sunday repeat days.",
  },
  {
    icon: "🌙",
    title: "Quiet Hours (DND)",
    desc: "Automatically pause reminders during sleep or focus hours.",
  },
  {
    icon: "🔥",
    title: "Daily Streak & Offline Cache",
    desc: "Track your daily health streak and keep viewing tasks even when offline.",
  },
];

export default function LandingPage() {
  const { data: session } = useSession();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleMobileInstall() {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else {
      alert(
        "To install on Android/iOS: tap your browser menu (⋮ or Share) and select 'Add to Home screen'."
      );
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <img
            src="/avatars/doraemon.jpg"
            alt="Task Buddy"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-sky-400"
          />
          <span className="text-lg font-bold tracking-tight">Task Buddy</span>
        </div>

        <div className="flex items-center gap-6 text-sm font-medium text-slate-300">
          <a href="#features" className="hidden hover:text-white sm:inline">
            Features
          </a>
          <a href="#download" className="hidden hover:text-white sm:inline">
            Download
          </a>
          <Link
            href="/dashboard"
            className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-sky-500/25 transition hover:bg-sky-400"
          >
            Open Dashboard →
          </Link>
          {session?.user ? (
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
            >
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  className="h-5 w-5 rounded-full"
                />
              )}
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-14 text-center">
        <span className="inline-block rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
          Personal Health &amp; Break Reminder Assistant
        </span>

        <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Never Forget to{" "}
          <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
            Hydrate &amp; Rest
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Task Buddy brings your favorite animated characters right to your
          desktop and mobile screen to gently remind you to drink water, take
          lunch, sip tea, and rest your eyes.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://github.com/codingmaster094/Buddy-Task/releases/download/v1.0.0/Task.Buddy.Setup.0.1.0.exe"
            className="rounded-2xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-sky-500/25 transition hover:bg-sky-400"
          >
            💻 Download for Windows
          </a>
          <Link
            href="/dashboard"
            className="rounded-2xl border border-slate-700 bg-slate-800/80 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            🚀 Open Web Dashboard
          </Link>
        </div>

        {/* Character Showcase */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          {CHARACTERS.map((ch) => (
            <div
              key={ch.name}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3"
            >
              <img
                src={ch.img}
                alt={ch.name}
                className="h-14 w-14 rounded-full object-cover object-top ring-2 ring-sky-500/40"
              />
              <span className="text-xs font-semibold text-slate-300">
                {ch.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Download Section: Windows, Mac, Android */}
      <section id="download" className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">
          Download Task Buddy
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Available for Desktop and Mobile devices
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {/* Windows */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
            <div>
              <span className="text-2xl">🪟</span>
              <h3 className="mt-3 text-lg font-bold">Windows</h3>
              <p className="mt-1 text-xs text-slate-400">
                Global desktop character popups on any window + auto-start on
                boot.
              </p>
            </div>
            <a
              href="https://github.com/codingmaster094/Buddy-Task/releases/download/v1.0.0/Task.Buddy.Setup.0.1.0.exe"
              className="mt-6 block rounded-xl bg-sky-500 py-2.5 text-center text-xs font-bold text-white transition hover:bg-sky-400"
            >
              Download .exe (v1.0.0)
            </a>
          </div>

          {/* Mac */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/50 p-6 opacity-80">
            <div>
              <span className="text-2xl">🍎</span>
              <h3 className="mt-3 text-lg font-bold">macOS</h3>
              <p className="mt-1 text-xs text-slate-400">
                Universal Apple Silicon &amp; Intel .dmg installer.
              </p>
            </div>
            <span className="mt-6 block rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-center text-xs font-semibold text-slate-400">
              Coming Soon (.dmg)
            </span>
          </div>

          {/* Android / Mobile */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
            <div>
              <span className="text-2xl">📱</span>
              <h3 className="mt-3 text-lg font-bold">Android &amp; Mobile</h3>
              <p className="mt-1 text-xs text-slate-400">
                Install as a mobile app with push notifications &amp; offline
                support.
              </p>
            </div>
            <button
              onClick={handleMobileInstall}
              className="mt-6 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-400"
            >
              📲 Install Mobile App
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">
          Built for Your Daily Wellness
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <span className="text-2xl">{f.icon}</span>
              <h3 className="mt-3 text-base font-bold">{f.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>
          Task Buddy •{" "}
          <a
            href="https://github.com/codingmaster094/Buddy-Task"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 hover:underline"
          >
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
