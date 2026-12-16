import Link from "next/link";
import {
  BellRing,
  CalendarClock,
  Coffee,
  Download,
  Droplets,
  Eye,
  Flame,
  Laptop,
  Mail,
  Monitor,
  Moon,
  PlusCircle,
  Power,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Utensils,
  WifiOff,
} from "lucide-react";
import { APP_CONFIG } from "@/config/app";
import Navbar from "@/components/landing/Navbar";
import HeroDemo from "@/components/landing/HeroDemo";
import BuddyGallery from "@/components/landing/BuddyGallery";
import FaqAccordion from "@/components/landing/FaqAccordion";
import MotionSection from "@/components/landing/MotionSection";
import MobileInstallButton from "@/components/landing/MobileInstallButton";

const REMINDER_TYPES = [
  { name: "Water", interval: "Every 30 min", icon: Droplets, color: "text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-300" },
  { name: "Lunch", interval: "Daily 1:00 PM", icon: Utensils, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300" },
  { name: "Tea", interval: "Every 3 hours", icon: Coffee, color: "text-orange-600 bg-orange-50 dark:bg-orange-950/60 dark:text-orange-300" },
  { name: "Rest", interval: "Every 45 min", icon: Eye, color: "text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-300" },
  { name: "Email Check", interval: "Every 2 hours", icon: Mail, color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-300" },
  { name: "Custom", interval: "HH:MM:SS", icon: PlusCircle, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300" },
];

const BENTO_FEATURES = [
  {
    icon: Sparkles,
    title: "Animated Popups",
    desc: "Transparent character overlays appear gently on your screen without stealing focus.",
    span: "sm:col-span-2",
  },
  {
    icon: CalendarClock,
    title: "Flexible Schedules",
    desc: "Set custom HH:MM:SS intervals and pick Monday–Sunday repeat days.",
    span: "",
  },
  {
    icon: Moon,
    title: "Quiet Hours (DND)",
    desc: "Pause all reminders automatically during sleep or deep-work hours.",
    span: "",
  },
  {
    icon: Flame,
    title: "Daily Streaks",
    desc: "Track completed breaks today and build a consistent daily health streak.",
    span: "",
  },
  {
    icon: WifiOff,
    title: "Offline-First Cache",
    desc: "Your schedule stays accessible locally even when your connection drops.",
    span: "",
  },
  {
    icon: Power,
    title: "Auto-Start on Boot",
    desc: "Launches quietly in your Windows system tray when you turn on your PC.",
    span: "sm:col-span-2",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Navbar />

      <main id="main-content">
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/80 via-white to-transparent dark:from-teal-950/30 dark:via-slate-950 dark:to-transparent">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/80 px-3.5 py-1 text-xs font-semibold text-teal-700 shadow-sm backdrop-blur dark:border-teal-900/60 dark:bg-slate-900/80 dark:text-teal-300">
                ✨ Desktop &amp; Web Reminder Buddy • v{APP_CONFIG.version}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Small breaks.{" "}
                <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent dark:from-teal-400 dark:to-emerald-400">
                  Big difference.
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                A calm animated buddy that pops up on your screen to remind you
                to drink water, eat lunch, take tea breaks, and rest your eyes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={APP_CONFIG.windowsDownloadUrl}
                  className="inline-flex items-center gap-2 rounded-2xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-600/25 transition hover:bg-teal-700 hover:text-white"
                >
                  <Download className="h-4 w-4" />
                  Download for Windows
                </a>
                <a
                  href="#download"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-800 dark:hover:bg-teal-950/60 dark:hover:text-teal-300"
                >
                  Explore Platforms
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-4 top-6 z-10 hidden rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur sm:block dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200">
                💧 Every 30 min
              </div>
              <div className="absolute -right-4 bottom-10 z-10 hidden rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-amber-600 shadow-lg backdrop-blur sm:block dark:border-slate-800 dark:bg-slate-900/90 dark:text-amber-400">
                🔥 Daily Streak
              </div>
              <HeroDemo />
            </div>
          </div>
        </section>

        {/* 3. Trust Strip */}
        <section className="border-y border-slate-200/80 bg-white/70 py-6 dark:border-slate-800/80 dark:bg-slate-900/40">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 px-4 text-center sm:grid-cols-4 sm:px-6">
            {[
              { icon: Sparkles, label: "100% Free" },
              { icon: WifiOff, label: "Works Offline" },
              { icon: Power, label: "Auto-start on Boot" },
              { icon: ShieldCheck, label: "Privacy-first" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 sm:text-sm dark:text-slate-300"
                >
                  <Icon className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <MotionSection>
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                How it works
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                Three simple steps to build healthier daily habits.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: CalendarClock,
                  title: "Add a task and time",
                  desc: "Pick a category, set an HH:MM:SS interval or fixed time, and choose your repeat days.",
                },
                {
                  step: "02",
                  icon: BellRing,
                  title: "Your buddy pops up",
                  desc: "When it is time, your animated buddy appears gently in the corner of your screen.",
                },
                {
                  step: "03",
                  icon: Sparkles,
                  title: "Tap Done or Later",
                  desc: "Log your break to grow your daily streak, or snooze for 5 minutes if you are busy.",
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {s.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </MotionSection>
        </section>

        {/* 5. Reminder Types */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <MotionSection>
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Reminders for every part of your day
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                Start with built-in templates or create your own.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {REMINDER_TYPES.map((r) => {
                const Icon = r.icon;
                return (
                  <div
                    key={r.name}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${r.color}`}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {r.name}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Default: {r.interval}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </MotionSection>
        </section>

        {/* 6. Meet Your Buddies (Original Characters Only) */}
        <section id="characters" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <MotionSection>
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Meet your buddies
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                Choose an original companion that fits your vibe.
              </p>
            </div>
            <BuddyGallery />
          </MotionSection>
        </section>

        {/* 7. Features Bento Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <MotionSection>
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Thoughtful features, zero clutter
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                Designed to stay out of your way until you need a break.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {BENTO_FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${f.span}`}
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </MotionSection>
        </section>

        {/* 8. Download Section */}
        <section id="download" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <MotionSection>
            <div className="text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Download Task Buddy
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                Version {APP_CONFIG.version} • Free for personal use
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {/* Windows */}
              <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-white p-6 shadow-sm dark:border-teal-900/50 dark:bg-slate-900">
                <div>
                  <Monitor className="h-7 w-7 text-teal-600 dark:text-teal-400" />
                  <h3 className="mt-3 text-lg font-bold">Windows</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Global desktop popups on any window + system tray.
                  </p>
                </div>
                <a
                  href={APP_CONFIG.windowsDownloadUrl}
                  className="mt-6 block rounded-xl bg-teal-600 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-teal-700 hover:text-white"
                >
                  Download .exe (v{APP_CONFIG.version})
                </a>
              </div>

              {/* macOS */}
              <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-white p-6 shadow-sm dark:border-teal-900/50 dark:bg-slate-900">
                <div>
                  <Laptop className="h-7 w-7 text-teal-600 dark:text-teal-400" />
                  <h3 className="mt-3 text-lg font-bold">macOS</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Universal Apple Silicon &amp; Intel .dmg installer.
                  </p>
                </div>
                <a
                  href={APP_CONFIG.macDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 block rounded-xl bg-teal-600 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-teal-700 hover:text-white"
                >
                  Download .dmg (v{APP_CONFIG.version})
                </a>
              </div>

              {/* Android / Mobile */}
              <div className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-white p-6 shadow-sm dark:border-teal-900/50 dark:bg-slate-900">
                <div>
                  <Smartphone className="h-7 w-7 text-teal-600 dark:text-teal-400" />
                  <h3 className="mt-3 text-lg font-bold">Android &amp; Mobile</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Download the native Android .apk or install as a mobile app.
                  </p>
                </div>
                <div className="mt-6 space-y-2">
                  <a
                    href={APP_CONFIG.androidDownloadUrl}
                    className="block w-full rounded-xl bg-teal-600 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-teal-700 hover:text-white"
                  >
                    Download Android .apk
                  </a>
                  <MobileInstallButton />
                </div>
              </div>
            </div>
          </MotionSection>
        </section>

        {/* 9. FAQ Accordion */}
        <section id="faq" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <MotionSection>
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Frequently asked questions
              </h2>
            </div>
            <FaqAccordion />
          </MotionSection>
        </section>

        {/* 10. Final CTA Band */}
        <section className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-12 text-center text-white shadow-lg">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready for calmer, healthier workdays?
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-teal-100">
              Download Task Buddy for Windows or open the web dashboard in
              seconds.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={APP_CONFIG.windowsDownloadUrl}
                className="rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-teal-700 transition hover:bg-teal-50 hover:text-teal-800"
              >
                Download for Windows
              </a>
              <a
                href="#features"
                className="rounded-xl border border-white/30 bg-teal-800/40 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800/70 hover:text-white"
              >
                Explore Features
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <p>© 2026 Task Buddy. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#features" className="hover:text-teal-600">
              Features
            </a>
            <a href="#download" className="hover:text-teal-600">
              Download
            </a>
            <a href="#faq" className="hover:text-teal-600">
              FAQ
            </a>
            <a
              href={APP_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-teal-600"
            >
              GitHub
            </a>
            <Link href="/dashboard" className="hover:text-teal-600">
              Privacy
            </Link>
            <Link href="/dashboard" className="hover:text-teal-600">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
