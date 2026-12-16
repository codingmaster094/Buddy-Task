"use client";

import { useEffect, useState } from "react";

export default function MobileInstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleInstall() {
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
    <button
      type="button"
      onClick={handleInstall}
      className="mt-6 w-full rounded-xl bg-teal-600 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-700 hover:text-white"
    >
      📲 Install Mobile App
    </button>
  );
}
