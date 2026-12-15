"use client";

import React, { useEffect, useState } from "react";

const SPLASH_STORAGE_KEY = "kanto-splash-seen";

export function SplashScreen() {
  const [phase, setPhase] = useState<"idle" | "playing" | "fading" | "done">(
    "idle"
  );

  useEffect(() => {
    let fadeTimer: number | undefined;
    let doneTimer: number | undefined;

    const startTimer = window.setTimeout(() => {
      try {
        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        const alreadySeen = window.sessionStorage.getItem(SPLASH_STORAGE_KEY);

        if (reducedMotion || alreadySeen) {
          setPhase("done");
          return;
        }

        window.sessionStorage.setItem(SPLASH_STORAGE_KEY, "1");
      } catch {
        // Ignore storage/matchMedia errors in restricted environments
      }

      setPhase("playing");

      fadeTimer = window.setTimeout(() => {
        setPhase("fading");
      }, 1500);

      doneTimer = window.setTimeout(() => {
        setPhase("done");
      }, 2050);
    }, 0);

    return () => {
      window.clearTimeout(startTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
      if (doneTimer !== undefined) window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "idle" || phase === "done") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] flex items-center justify-center bg-white transition-opacity duration-500 ease-out ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center px-6 select-none">
        {/* 1. KANTO slides in first */}
        <div className="overflow-hidden">
          <div className="kanto-splash-brand flex items-center gap-2.5 font-sans text-4xl sm:text-6xl font-bold uppercase tracking-[0.28em] text-[#181A1F]">
            <span>KANTO</span>
            <span className="inline-block h-2.5 w-2.5 bg-[#9E1B24]" />
          </div>
        </div>

        {/* 2. Below KANTO: CUBAN comes in first, then WEARS */}
        <div className="mt-3 flex items-center gap-3 overflow-hidden font-sans text-xs sm:text-sm font-semibold uppercase tracking-[0.42em] text-[#525866]">
          <span className="kanto-splash-cuban inline-block">CUBAN</span>
          <span className="kanto-splash-wears inline-block text-[#9E1B24]">
            WEARS
          </span>
        </div>
      </div>
    </div>
  );
}
