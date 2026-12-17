"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";

export default function Home() {
  const { data: session, status } = useSession();
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [toastMsg, setToastMsg] = useState("");

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  }
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [webPopupTask, setWebPopupTask] = useState(null);
  const [popupsEnabled, setPopupsEnabled] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("taskbuddy_popups_enabled");
      if (saved !== null) {
        queueMicrotask(() => setPopupsEnabled(saved === "true"));
      } else {
        const isMobileOrPWA =
          /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
          window.matchMedia("(display-mode: standalone)").matches;
        if (isMobileOrPWA) {
          queueMicrotask(() => setPopupsEnabled(true));
        }
      }
    } catch {}
  }, []);

  function togglePopups() {
    setPopupsEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("taskbuddy_popups_enabled", String(next));
      } catch {}
      return next;
    });
  }
  const [quietHours, setQuietHours] = useState({
    quietHoursEnabled: false,
    quietStart: "22:00",
    quietEnd: "07:00",
    popupSize: "medium",
    popupPosition: "bottom-right",
    popupFontColor: "#1e293b",
    popupFontFamily: "sans",
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [stats, setStats] = useState({
    todayCount: 0,
    totalCompleted: 0,
    streakDays: 0,
  });

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.data) setStats(d.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.data) {
          setQuietHours({
            quietHoursEnabled: Boolean(d.data.quietHoursEnabled),
            quietStart: d.data.quietStart || "22:00",
            quietEnd: d.data.quietEnd || "07:00",
            popupSize: d.data.popupSize || "medium",
            popupPosition: d.data.popupPosition || "bottom-right",
            popupFontColor: d.data.popupFontColor || "#1e293b",
            popupFontFamily: d.data.popupFontFamily || "sans",
          });
        }
      })
      .catch(() => {});
  }, []);

  async function saveQuietHours(next) {
    setQuietHours(next);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
    } catch {
      // silent
    }
  }

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Task Buddy...
          </p>
        </div>
      </main>
    );
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || "Failed to send code.");
      } else {
        setOtpSent(true);
      }
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await signIn("email-otp", {
        email: otpEmail,
        code: otpCode,
        redirect: false,
      });
      if (res?.error) {
        setOtpError("Invalid or expired code. Please try again.");
      }
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white/95 p-8 text-center shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-lg shadow-teal-500/25">
            <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.2" />
              <path d="M12 9v4l2.5 1.5" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to Task Buddy
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter your Gmail address to receive a 6-digit login code.
          </p>

          {otpError && (
            <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
              {otpError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-3 text-left">
              <input
                type="email"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                placeholder="Enter your Gmail address"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Sending code..." : "Send Login Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3 text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Code sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{otpEmail}</span>
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy || otpCode.length < 6}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setOtpError("");
                }}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Web/Mobile poller (when not running inside Electron)
  useEffect(() => {
    if (!popupsEnabled || window.electronAPI) return;
    if (typeof window !== "undefined" && window.paaniBuddy) return;

    const interval = setInterval(async () => {
      if (webPopupTask) return;
      try {
        const res = await fetch("/api/tasks?due=true");
        if (!res.ok) return;
        const json = await res.json();
        const due = json?.data || [];
        if (!due.length) return;

        const latest = due[due.length - 1];
        await fetch(`/api/tasks/${latest._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "triggered" }),
        });
        setWebPopupTask((prev) => prev || latest);
        if (
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          new Notification("Task Buddy", {
            body: latest.title,
            icon: latest.characterId?.avatar || "/avatars/doraemon.jpg",
          });
        }
      } catch {
        // silent retry
      }
    }, 15000);

    if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Task Buddy...
          </p>
        </div>
      </main>
    );
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || "Failed to send code.");
      } else {
        setOtpSent(true);
      }
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await signIn("email-otp", {
        email: otpEmail,
        code: otpCode,
        redirect: false,
      });
      if (res?.error) {
        setOtpError("Invalid or expired code. Please try again.");
      }
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white/95 p-8 text-center shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-lg shadow-teal-500/25">
            <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.2" />
              <path d="M12 9v4l2.5 1.5" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to Task Buddy
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter your Gmail address to receive a 6-digit login code.
          </p>

          {otpError && (
            <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
              {otpError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-3 text-left">
              <input
                type="email"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                placeholder="Enter your Gmail address"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Sending code..." : "Send Login Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3 text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Code sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{otpEmail}</span>
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy || otpCode.length < 6}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setOtpError("");
                }}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return () => clearInterval(interval);
  }, [webPopupTask, popupsEnabled]);

  async function handleInstallApp() {
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      await Notification.requestPermission().catch(() => {});
    }
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else {
      alert("To install on mobile: tap your browser menu (⋮ or Share) and select 'Add to Home screen'.");
    }
  }

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [tasksRes, catsRes, charsRes] = await Promise.all([
        fetch("/api/tasks"),
        fetch("/api/categories"),
        fetch("/api/characters"),
      ]);
      const tasksData = await tasksRes.json();
      const catsData = await catsRes.json();
      const charsData = await charsRes.json();

      if (!tasksRes.ok || !tasksData.success) {
        throw new Error(tasksData.error || "Failed to load tasks.");
      }
      setTasks(tasksData.data || []);
      try {
        localStorage.setItem("taskbuddy_tasks_cache", JSON.stringify(tasksData.data || []));
      } catch {}
      if (catsRes.ok && catsData.success) {
        setCategories(catsData.data || []);
      }
      if (charsRes.ok && charsData.success) {
        setCharacters(charsData.data || []);
      }
    } catch (err) {
      try {
        const cached = localStorage.getItem("taskbuddy_tasks_cache");
        if (cached) {
          setTasks(JSON.parse(cached));
          return;
        }
      } catch {}
      setError(err.message || "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Listen for close message from /reminder iframe (Vercel / Web / Mobile)
  useEffect(() => {
    const onMessage = (event) => {
      if (event.data?.type === "TASK_BUDDY_CLOSE") {
        setWebPopupTask(null);
        fetchAll();
      }
    };
    window.addEventListener("message", onMessage);
    const silentRefresh = async () => {
      try {
        const res = await fetch("/api/tasks");
        const data = await res.json();
        if (res.ok && data?.success) setTasks(data.data || []);
      } catch {}
    };
    const refreshTimer = setInterval(silentRefresh, 5000);
    window.addEventListener("focus", silentRefresh);
    if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Task Buddy...
          </p>
        </div>
      </main>
    );
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || "Failed to send code.");
      } else {
        setOtpSent(true);
      }
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await signIn("email-otp", {
        email: otpEmail,
        code: otpCode,
        redirect: false,
      });
      if (res?.error) {
        setOtpError("Invalid or expired code. Please try again.");
      }
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white/95 p-8 text-center shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-lg shadow-teal-500/25">
            <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.2" />
              <path d="M12 9v4l2.5 1.5" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to Task Buddy
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter your Gmail address to receive a 6-digit login code.
          </p>

          {otpError && (
            <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
              {otpError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-3 text-left">
              <input
                type="email"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                placeholder="Enter your Gmail address"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Sending code..." : "Send Login Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3 text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Code sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{otpEmail}</span>
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy || otpCode.length < 6}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setOtpError("");
                }}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return () => window.removeEventListener("message", onMessage);
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/tasks"), fetch("/api/categories"), fetch("/api/characters")])
      .then(async ([tRes, cRes, chRes]) => {
        const tData = await tRes.json();
        const cData = await cRes.json();
        const chData = await chRes.json();
        if (!active) return;
        if (!tRes.ok || !tData.success) {
          throw new Error(tData.error || "Failed to load tasks.");
        }
        setTasks(tData.data || []);
        if (cRes.ok && cData.success) {
          setCategories(cData.data || []);
        }
        if (chRes.ok && chData.success) {
          setCharacters(chData.data || []);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not connect to server.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Task Buddy...
          </p>
        </div>
      </main>
    );
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || "Failed to send code.");
      } else {
        setOtpSent(true);
      }
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await signIn("email-otp", {
        email: otpEmail,
        code: otpCode,
        redirect: false,
      });
      if (res?.error) {
        setOtpError("Invalid or expired code. Please try again.");
      }
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white/95 p-8 text-center shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-lg shadow-teal-500/25">
            <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.2" />
              <path d="M12 9v4l2.5 1.5" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to Task Buddy
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter your Gmail address to receive a 6-digit login code.
          </p>

          {otpError && (
            <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
              {otpError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-3 text-left">
              <input
                type="email"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                placeholder="Enter your Gmail address"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Sending code..." : "Send Login Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3 text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Code sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{otpEmail}</span>
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy || otpCode.length < 6}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setOtpError("");
                }}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return () => {
      active = false;
    };
  }, []);

  async function handleTogglePause(task) {
    setBusyId(task._id);
    const nextStatus = task.status === "paused" ? "pending" : "paused";
    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update status.");
      }
      await fetchAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete task.");
      }
      setDeleteConfirmId(null);
      await fetchAll();
      showToast("Task deleted successfully!");
      await fetchAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const filteredTasks =
    selectedCategory === "all"
      ? tasks
      : tasks.filter((t) => t.categoryId?._id === selectedCategory);

  const activeCount = tasks.filter((t) => t.status !== "paused").length;
  const pausedCount = tasks.filter((t) => t.status === "paused").length;

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Task Buddy...
          </p>
        </div>
      </main>
    );
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOtpError(data.error || "Failed to send code.");
      } else {
        setOtpSent(true);
      }
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setOtpError("");
    setOtpBusy(true);
    try {
      const res = await signIn("email-otp", {
        email: otpEmail,
        code: otpCode,
        redirect: false,
      });
      if (res?.error) {
        setOtpError("Invalid or expired code. Please try again.");
      }
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setOtpBusy(false);
    }
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="w-full max-w-md rounded-3xl border border-sky-100 bg-white/95 p-8 text-center shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-lg shadow-teal-500/25">
            <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.2" />
              <path d="M12 9v4l2.5 1.5" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to Task Buddy
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter your Gmail address to receive a 6-digit login code.
          </p>

          {otpError && (
            <div className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
              {otpError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="mt-5 space-y-3 text-left">
              <input
                type="email"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                placeholder="Enter your Gmail address"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Sending code..." : "Send Login Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-3 text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Code sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{otpEmail}</span>
              </p>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={otpBusy || otpCode.length < 6}
                className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
              >
                {otpBusy ? "Verifying..." : "Verify & Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode("");
                  setOtpError("");
                }}
                className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-3 py-5 sm:px-6 sm:py-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-start">
        {/* Premium Left Sidebar */}
        <aside className="flex w-full shrink-0 flex-col justify-between gap-5 rounded-3xl border border-teal-100/80 bg-white/95 p-5 shadow-xl shadow-slate-200/50 backdrop-blur-md md:sticky md:top-6 md:w-72 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-none">
          <div className="space-y-5">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-md shadow-teal-500/25">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" fill="currentColor" fillOpacity="0.22" />
                  <path d="M12 9v4l2.5 1.5" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Task Buddy
                </h1>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Desktop Break Assistant
                </p>
              </div>
            </div>

            {/* Primary CTA */}
            <button
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="w-full rounded-2xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-teal-500/20 transition hover:from-teal-700 hover:to-sky-700"
            >
              + New Reminder
            </button>

            {/* Task Stats */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-800/70">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Total</p>
                <p className="mt-0.5 text-sm font-bold text-slate-800 dark:text-white">{tasks.length}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-2.5 dark:bg-emerald-950/40">
                <p className="text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">Active</p>
                <p className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">{activeCount}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-2.5 dark:bg-amber-950/40">
                <p className="text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-400">Paused</p>
                <p className="mt-0.5 text-sm font-bold text-amber-700 dark:text-amber-300">{pausedCount}</p>
              </div>
            </div>

            {/* Sidebar Navigation / Actions */}
            <div className="space-y-2">
              <button
                onClick={togglePopups}
                className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                  popupsEnabled
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <span>{popupsEnabled ? "🔔 Web Popups" : "🔕 Web Popups"}</span>
                <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold dark:bg-slate-900">
                  {popupsEnabled ? "ON" : "OFF"}
                </span>
              </button>

              <button
                onClick={() => setSettingsOpen(true)}
                className="flex w-full items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <span>⚙️</span>
                <span>Settings</span>
              </button>

              <a
                href="https://github.com/codingmaster094/Buddy-Task/releases/download/0.1.0/Task.Buddy.Setup.0.1.0.exe"
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300"
              >
                <span>💻</span>
                <span>Download Desktop App</span>
              </a>
            </div>
          </div>

          {/* Bottom Profile Card */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3 dark:border-slate-700 dark:bg-slate-800/80">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-xs font-bold text-white">
                {(session.user?.email?.[0] || "U").toUpperCase()}
              </div>
              <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                {session.user?.email}
              </span>
            </div>
            <button
              onClick={() => signOut()}
              className="shrink-0 rounded-xl bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="min-w-0 flex-1 space-y-6">

        {/* Quiet Hours (DND) & Daily Streak Bar */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-2.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={quietHours.quietHoursEnabled}
                onChange={(e) =>
                  saveQuietHours({
                    ...quietHours,
                    quietHoursEnabled: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-sky-600"
              />
              <span>🌙 Quiet Hours</span>
            </label>
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <input
                type="time"
                value={quietHours.quietStart}
                onChange={(e) =>
                  saveQuietHours({ ...quietHours, quietStart: e.target.value })
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <span>to</span>
              <input
                type="time"
                value={quietHours.quietEnd}
                onChange={(e) =>
                  saveQuietHours({ ...quietHours, quietEnd: e.target.value })
                }
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-around rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-2.5 text-xs font-semibold shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <span className="text-orange-600 dark:text-orange-400">
              🔥 {stats.streakDays}d Streak
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">
              ✅ {stats.todayCount} Done Today
            </span>
            <span className="text-sky-600 dark:text-sky-400">
              🏆 {stats.totalCompleted} All-Time
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setSelectedCategory(cat._id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat._id
                  ? "bg-sky-600 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Task Cards Grid */}
        <TaskList
          tasks={filteredTasks}
          loading={loading}
          error={error}
          onRetry={fetchAll}
          onEdit={(task) => {
            setEditingTask(task);
            setModalOpen(true);
          }}
          onTogglePause={handleTogglePause}
          onDelete={(id) => setDeleteConfirmId(id)}
          busyId={busyId}
        />

        {/* Delete Confirmation Modal */}
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Delete Task?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Are you sure you want to delete this task? This action cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyId === deleteConfirmId}
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {busyId === deleteConfirmId ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Toast Popup */}
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-lg">
            ✅ {toastMsg}
          </div>
        )}

        {/* Modal for Add / Edit */}
        {modalOpen && (
          <TaskForm
            key={editingTask?._id || "new"}
            categories={categories}
            characters={characters}
            editingTask={editingTask}
            onClose={() => {
              setModalOpen(false);
              setEditingTask(null);
            }}
            onSaved={() => {
              const wasEdit = Boolean(editingTask);
              setModalOpen(false);
              setEditingTask(null);
              fetchAll();
              showToast(wasEdit ? "Task updated successfully!" : "Task created successfully!");
            }}
          />
        )}
        {/* Web/Mobile Character Popup (for Vercel / Browser) */}
        {webPopupTask && (
          <div
            className={`pointer-events-none fixed inset-0 z-50 flex p-3 sm:p-5 ${
              quietHours.popupPosition === "bottom-left"
                ? "items-end justify-start"
                : quietHours.popupPosition === "top-right"
                ? "items-start justify-end"
                : quietHours.popupPosition === "center"
                ? "items-center justify-center"
                : "items-end justify-center sm:justify-end"
            }`}
          >
            <div
              className={`pointer-events-auto relative overflow-hidden rounded-3xl ${
                quietHours.popupSize === "small"
                  ? "h-[360px] w-[250px]"
                  : quietHours.popupSize === "large"
                  ? "h-[500px] w-[360px]"
                  : "h-[420px] w-full max-w-[300px]"
              }`}
            >
              <button
                onClick={() => {
                  setWebPopupTask(null);
                  fetchAll();
                }}
                className="absolute right-3 top-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-xs font-bold text-slate-700 shadow"
              >
                ✕
              </button>
              <iframe
                allow="autoplay"
                src={`/reminder?taskId=${encodeURIComponent(
                  webPopupTask._id
                )}&title=${encodeURIComponent(
                  webPopupTask.title
                )}&video=${encodeURIComponent(
                  webPopupTask.characterId?.videoFile ||
                    webPopupTask.categoryId?.videoFile ||
                    "/clips/doraemon/water.mp4"
                )}`}
                className="h-full w-full border-0 bg-transparent"
              />
            </div>
          </div>
        )}
        {/* Popup Settings Modal */}
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Popup Settings
                </h2>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-200 dark:bg-slate-800"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4 text-xs">
                <div>
                  <label className="mb-1 block font-semibold text-slate-500">
                    Popup Size
                  </label>
                  <select
                    value={quietHours.popupSize}
                    onChange={(e) =>
                      saveQuietHours({ ...quietHours, popupSize: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-500">
                    Popup Position
                  </label>
                  <select
                    value={quietHours.popupPosition}
                    onChange={(e) =>
                      saveQuietHours({ ...quietHours, popupPosition: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="center">Center</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-500">
                    Font Family
                  </label>
                  <select
                    value={quietHours.popupFontFamily}
                    onChange={(e) =>
                      saveQuietHours({
                        ...quietHours,
                        popupFontFamily: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-semibold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="sans">Sans-serif (Modern)</option>
                    <option value="serif">Serif (Classic)</option>
                    <option value="mono">Monospace</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-500">
                    Font Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={quietHours.popupFontColor}
                      onChange={(e) =>
                        saveQuietHours({
                          ...quietHours,
                          popupFontColor: e.target.value,
                        })
                      }
                      className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200"
                    />
                    <span className="font-mono text-slate-600 dark:text-slate-300">
                      {quietHours.popupFontColor}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="mt-2 w-full rounded-xl bg-sky-600 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </main>
  );
}
