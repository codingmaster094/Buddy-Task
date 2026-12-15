"use client";

import { useCallback, useEffect, useState } from "react";
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";

export default function Home() {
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

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Web/Mobile poller (when not running inside Electron)
  useEffect(() => {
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
        setWebPopupTask(latest);
      } catch {
        // silent retry
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [webPopupTask]);

  async function handleInstallApp() {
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
      if (catsRes.ok && catsData.success) {
        setCategories(catsData.data || []);
      }
      if (charsRes.ok && charsData.success) {
        setCharacters(charsData.data || []);
      }
    } catch (err) {
      setError(err.message || "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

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

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-6 py-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top App Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sky-100/80 bg-white/90 px-6 py-4 shadow-md backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Task Buddy
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Desktop Reminder &amp; Break Assistant
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Total: {tasks.length}
              </span>
              <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                Active: {activeCount}
              </span>
              <span className="rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                Paused: {pausedCount}
              </span>
            </div>

            <button
              onClick={handleInstallApp}
              className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-100"
            >
              📲 Install App
            </button>

            <button
              onClick={() => {
                setEditingTask(null);
                setModalOpen(true);
              }}
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700"
            >
              + New Reminder
            </button>
          </div>
        </header>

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
          onDelete={handleDelete}
          busyId={busyId}
        />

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
              setModalOpen(false);
              setEditingTask(null);
              fetchAll();
            }}
          />
        )}
        {/* Web/Mobile Character Popup (for Vercel / Browser) */}
        {webPopupTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="relative h-[520px] w-full max-w-sm overflow-hidden rounded-3xl">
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
      </div>
    </main>
  );
}
