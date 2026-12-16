"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Is Task Buddy free?",
    a: "Yes, Task Buddy is completely free to use on both Windows desktop and the web.",
  },
  {
    q: "Does it work offline?",
    a: "Yes. Your tasks are cached locally in your browser/app so you can still view your schedule even without an internet connection.",
  },
  {
    q: "What platforms are supported besides Windows?",
    a: "You can use the Web App on any modern browser (including mobile). Native macOS (.dmg) and Android builds are marked as coming soon.",
  },
  {
    q: "Where is my data stored?",
    a: "Your tasks, categories, quiet hours, and completion logs are stored in MongoDB Atlas, with local caching for offline access.",
  },
  {
    q: "What if a popup appears while I am busy?",
    a: "Just click 'Later' (or ignore it for 60 seconds) and Task Buddy will gently snooze the reminder for 5 minutes.",
  },
  {
    q: "How do I set Quiet Hours?",
    a: "Open the Dashboard, enable the Quiet Hours (Do Not Disturb) toggle, and pick your start and end times.",
  },
];

export default function FaqAccordion() {
  const [openIndexes, setOpenIndexes] = useState(() => FAQS.map((_, i) => i));

  function toggle(idx) {
    setOpenIndexes((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndexes.includes(idx);
        return (
          <div
            key={item.q}
            className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
