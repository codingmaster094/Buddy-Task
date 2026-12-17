"use client";

import { useState } from "react";

function toLocalDateTimeInput(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

const CATEGORY_ICONS = {
  "water-drinking": "💧",
  "lunch-break": "🍱",
  "tea-break": "☕",
  "rest-time": "🛋️",
};

const CATEGORY_PRESETS = {
  "water-drinking": [
    "Take a sip of water and stay hydrated",
    "थोड़ा पानी पी लीजिए, सेहत का ध्यान रखिए",
    "થોડું પાણી પી લો, તમારા સ્વાસ્થ્યનું ધ્યાન રાખો",
  ],
  "lunch-break": [
    "Time for a healthy meal, please eat well",
    "खाना खाने का समय हो गया है, आराम से खा लीजिए",
    "જમવાનો સમય થઈ ગયો છે, શાંતિથી જમી લો",
  ],
  "tea-break": [
    "Take a warm tea break and relax",
    "थोड़ी चाय पी लीजिए और मन को तरोताज़ा कीजिए",
    "થોડી ચા પી લો અને થોડો આરામ અનુભવો",
  ],
  "rest-time": [
    "Rest your eyes and stretch gently",
    "आँखों को थोड़ा आराम दीजिए और गहरी सांस लीजिए",
    "આંખોને થોડો આરામ આપો અને ઊંડો શ્વાસ લો",
  ],
};

const WEEKDAYS = [
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
  { label: "Sun", value: 0 },
];

export default function TaskForm({
  categories = [],
  characters = [],
  onSaved,
  editingTask,
  onClose,
}) {
  const initialTotalSec = editingTask?.intervalSeconds
    ? editingTask.intervalSeconds
    : editingTask?.intervalMinutes
    ? editingTask.intervalMinutes * 60
    : 1800; // default 00:30:00

  const [title, setTitle] = useState(editingTask?.title || "");
  const [dailyTarget, setDailyTarget] = useState(editingTask?.dailyTarget || 1);
  const [popupPosition, setPopupPosition] = useState(editingTask?.popupPosition || "bottom-right");
  const [categoryId, setCategoryId] = useState(
    editingTask?.categoryId?._id ||
      editingTask?.categoryId ||
      categories[0]?._id ||
      ""
  );
  const [characterId, setCharacterId] = useState(
    editingTask?.characterId?._id ||
      editingTask?.characterId ||
      characters[0]?._id ||
      ""
  );
  const [charDropdownOpen, setCharDropdownOpen] = useState(false);
  const [mode, setMode] = useState(
    editingTask
      ? editingTask.intervalSeconds || editingTask.intervalMinutes
        ? "interval"
        : "fixed"
      : "interval"
  );

  const [hours, setHours] = useState(Math.floor(initialTotalSec / 3600));
  const [minutes, setMinutes] = useState(
    Math.floor((initialTotalSec % 3600) / 60)
  );
  const [seconds, setSeconds] = useState(initialTotalSec % 60);

  const [daysOfWeek, setDaysOfWeek] = useState(
    editingTask?.daysOfWeek?.length
      ? editingTask.daysOfWeek
      : [1, 2, 3, 4, 5, 6, 0]
  );

  const [fixedDateTime, setFixedDateTime] = useState(
    editingTask && !editingTask.intervalSeconds && !editingTask.intervalMinutes
      ? toLocalDateTimeInput(editingTask.remindAt)
      : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggleDay(dayVal) {
    setDaysOfWeek((prev) =>
      prev.includes(dayVal)
        ? prev.filter((d) => d !== dayVal)
        : [...prev, dayVal]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Task title cannot be empty.");
      return;
    }

    if (daysOfWeek.length === 0) {
      setError("Please select at least one day of the week.");
      return;
    }

    let remindAtISO;
    let intervalSecVal = null;

    if (mode === "interval") {
      const h = Math.max(0, Number(hours) || 0);
      const m = Math.max(0, Number(minutes) || 0);
      const s = Math.max(0, Number(seconds) || 0);
      const totalSec = h * 3600 + m * 60 + s;

      if (totalSec < 10 || totalSec > 86400) {
        setError("Interval must be between 10 seconds and 24 hours.");
        return;
      }
      intervalSecVal = totalSec;
      remindAtISO = new Date(Date.now() + totalSec * 1000).toISOString();
    } else {
      if (!fixedDateTime) {
        setError("Please select a valid date and time.");
        return;
      }
      const parsed = new Date(fixedDateTime);
      if (Number.isNaN(parsed.getTime())) {
        setError("Invalid date-time format.");
        return;
      }
      remindAtISO = parsed.toISOString();
    }

    setSubmitting(true);
    try {
      const isEdit = Boolean(editingTask?._id);
      const url = isEdit ? `/api/tasks/${editingTask._id}` : "/api/tasks";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          remindAt: remindAtISO,
          intervalSeconds: intervalSecVal,
          intervalMinutes: intervalSecVal
            ? Math.max(1, Math.round(intervalSecVal / 60))
            : null,
          daysOfWeek,
          dailyTarget: Math.max(1, Number(dailyTarget) || 1),
          popupPosition,
          categoryId: categoryId || null,
          characterId: characterId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save task.");
      }

      onSaved();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  const activeCat = categories.find((c) => c._id === categoryId);
  const presets = CATEGORY_PRESETS[activeCat?.slug] || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingTask ? "Edit Reminder" : "New Reminder"}
            </h2>
            <p className="text-xs text-slate-500">
              Choose category, schedule &amp; repeat days
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {/* Category Selector Grid */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const selected = categoryId === cat._id;
                const icon = CATEGORY_ICONS[cat.slug] || "🔔";
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => setCategoryId(cat._id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      selected
                        ? "border-sky-600 bg-sky-50 text-sky-800 ring-2 ring-sky-600/20"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="text-base">{icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Character Selector Dropdown with Profile Avatar */}
          <div className="relative">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Buddy Character
            </label>
            {(() => {
              const selectedChar =
                characters.find((c) => c._id === characterId) || characters[0];
              return (
                <>
                  <button
                    type="button"
                    onClick={() => setCharDropdownOpen((o) => !o)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-2.5">
                      {selectedChar?.avatar?.startsWith("/") ? (
                        <img
                          src={selectedChar.avatar}
                          alt={selectedChar.name}
                          className="h-7 w-7 rounded-full object-cover object-top"
                        />
                      ) : selectedChar?.videoFile ? (
                        <span className="h-8 w-8 overflow-hidden rounded-full bg-sky-50 ring-1 ring-slate-200">
                          <video
                            src={selectedChar.videoFile}
                            muted
                            preload="metadata"
                            className="h-full w-full origin-top scale-150 object-cover object-top"
                          />
                        </span>
                      ) : (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-100 text-base">
                          {selectedChar?.avatar || "🐶"}
                        </span>
                      )}
                      <span>{selectedChar?.name || "Dog"}</span>
                    </span>
                    <span className="text-xs text-slate-400">
                      {charDropdownOpen ? "▲" : "▼"}
                    </span>
                  </button>

                  {charDropdownOpen && (
                    <div className="absolute z-20 mt-1.5 max-h-48 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      {characters
                        .filter((ch) => {
                          const catName =
                            categories.find((c) => c._id === categoryId)?.name?.toLowerCase() || "";
                          const charName = (ch.name || "").toLowerCase();
                          if (catName.includes("rest")) {
                            return charName.includes("doraemon") || charName.includes("nobita");
                          }
                          if (catName.includes("tea")) {
                            return !charName.includes("jerry");
                          }
                          return true;
                        })
                        .map((ch) => {
                        const isSel = ch._id === characterId;
                        return (
                          <button
                            key={ch._id}
                            type="button"
                            onClick={() => {
                              setCharacterId(ch._id);
                              setCharDropdownOpen(false);
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                              isSel
                                ? "bg-sky-50 text-sky-800"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {ch.avatar?.startsWith("/") ? (
                              <img
                                src={ch.avatar}
                                alt={ch.name}
                                className="h-7 w-7 rounded-full object-cover object-top"
                              />
                            ) : ch.videoFile ? (
                              <span className="h-8 w-8 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                                <video
                                  src={ch.videoFile}
                                  muted
                                  preload="metadata"
                                  className="h-full w-full origin-top scale-150 object-cover object-top"
                                />
                              </span>
                            ) : (
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-base">
                                {ch.avatar}
                              </span>
                            )}
                            <span>{ch.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Task Name + EN/HI/GU Presets */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Task Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Drink water, Take a tea break..."
              maxLength={120}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
            />
            {presets.length > 0 && null}
          </div>

          {/* Schedule Type */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Schedule Type
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("interval")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  mode === "interval"
                    ? "bg-white text-sky-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Interval (HH:MM:SS)
              </button>
              <button
                type="button"
                onClick={() => setMode("fixed")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  mode === "fixed"
                    ? "bg-white text-sky-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Fixed Date &amp; Time
              </button>
            </div>
          </div>

          {mode === "interval" ? (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Repeat Every (HH : MM : SS)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                    Hours
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
                <div>
                  <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                    Minutes
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
                <div>
                  <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                    Seconds
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={fixedDateTime}
                onChange={(e) => setFixedDateTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>
          )}

          {/* Monday to Sunday Weekday Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Repeat Days (Mon – Sun)
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((day) => {
                const active = daysOfWeek.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleDay(day.value)}
                    className={`rounded-xl py-2 text-[11px] font-semibold transition ${
                      active
                        ? "bg-sky-600 text-white shadow-sm"
                        : "border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          {(() => {
            const selCat = categories.find((c) => c._id === categoryId);
            const isWater =
              selCat?.name?.toLowerCase().includes("water") ||
              title.toLowerCase().includes("water");
            if (!isWater) return null;
            return (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Daily Target (glasses per day, e.g. 10)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            );
          })()}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Popup Position
            </label>
            <select
              value={popupPosition}
              onChange={(e) => setPopupPosition(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="top-right">Top Right</option>
              <option value="top-left">Top Left</option>
              <option value="center">Center</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-2/3 rounded-xl bg-sky-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : editingTask
                ? "Save Changes"
                : "Create Reminder"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
