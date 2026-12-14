"use client";

import { useEffect, useSyncExternalStore } from "react";
import { toggleFullscreen } from "@/lib/browser";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

const isFullscreen = () => document.fullscreenElement !== null;

export default function FullscreenButton({ className = "" }: { className?: string }) {
  const active = useSyncExternalStore(subscribe, isFullscreen, () => false);

  // Shortcut F buat masuk/keluar fullscreen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyF" && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      type="button"
      onClick={toggleFullscreen}
      title={active ? "Keluar fullscreen (F)" : "Fullscreen (F)"}
      aria-label={active ? "Keluar fullscreen" : "Fullscreen"}
      className={`group grid h-11 w-11 place-items-center text-white/80 transition hover:text-white active:scale-90 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 drop-shadow transition group-hover:scale-110"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="square"
      >
        {active ? (
          <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
        ) : (
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        )}
      </svg>
    </button>
  );
}
