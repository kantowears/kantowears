"use client";

import React, { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "kanto_pwa_install_dismissed";

export function PwaManager() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Only register Service Worker in production; in dev, unregister to avoid stale chunks
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker
          .register("/sw.js", { scope: "/" })
          .catch(() => {
            // Ignore registration errors in unsupported environments
          });
      } else {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          for (const reg of regs) {
            reg.unregister();
          }
        });
        if ("caches" in window) {
          caches.keys().then((keys) => {
            for (const key of keys) {
              if (key.startsWith("kanto-wears-")) {
                caches.delete(key);
              }
            }
          });
        }
      }
    }

    // Check if already installed or dismissed
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        (window.navigator as Navigator & { standalone?: boolean }).standalone ===
          true);

    if (isStandalone) return;

    try {
      const wasDismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
      setDismissed(wasDismissed);
    } catch {
      setDismissed(false);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!installPrompt || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-xs border border-[#0B0B0C] bg-[#0B0B0C] text-white p-4 shadow-none">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 bg-[#D90429]" aria-hidden="true" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D4D4D8]">
            KANTO APP
          </span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D4D4D8] hover:text-white"
        >
          [×]
        </button>
      </div>
      <p className="mt-2 text-xs text-white leading-relaxed">
        Install Kanto Wears for quick access and offline browsing.
      </p>
      <button
        type="button"
        onClick={handleInstall}
        className="mt-3 w-full bg-[#D90429] py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#B00320] transition-colors"
      >
        Install App →
      </button>
    </div>
  );
}
