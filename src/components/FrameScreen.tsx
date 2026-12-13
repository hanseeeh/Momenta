"use client";

import { useEffect, useRef } from "react";
import { BOOTH } from "@/config/booth";
import { FRAMES, getFrame } from "@/config/frames";
import FramePreview from "./FramePreview";
import type { Settings } from "./Booth";

export default function FrameScreen({
  settings,
  onChange,
  onNext,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onNext: () => void;
}) {
  const frame = getFrame(settings.frameId);

  const nextRef = useRef(onNext);
  useEffect(() => {
    nextRef.current = onNext;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        nextRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-4">
      {/* Preview besar */}
      <section className="bento row-span-2 flex min-h-0 flex-col">
        <h2 className="bento-title">Preview</h2>
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-card-muted p-6">
          <FramePreview frame={frame} />
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="text-2xl font-black">{frame.name}</div>
          <div className="text-sm text-foreground/50">
            {frame.slots.length} foto · {(frame.width / frame.dpi).toFixed(0)}×{(frame.height / frame.dpi).toFixed(0)} inci
          </div>
        </div>
      </section>

      {/* Pilihan frame */}
      <section className="bento flex min-h-0 flex-col">
        <h2 className="bento-title">Pilih Frame</h2>
        <div className="grid min-h-0 flex-1 auto-rows-[minmax(0,1fr)] grid-cols-3 gap-3 overflow-y-auto">
          {FRAMES.map((f) => {
            const active = f.id === frame.id;
            return (
              <button
                key={f.id}
                onClick={() => onChange({ ...settings, frameId: f.id })}
                className={`flex min-h-48 flex-col items-center gap-2 rounded-2xl border-[3px] p-3 transition ${
                  active ? "border-accent bg-card-muted" : "border-transparent bg-card-muted/50 hover:border-accent-soft"
                }`}
              >
                <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                  <FramePreview frame={f} />
                </div>
                <span className="text-sm font-bold">{f.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Setting + mulai */}
      <section className="grid grid-cols-[auto_1fr] gap-4">
        <div className="bento">
          <h2 className="bento-title">Countdown</h2>
          <div className="flex gap-2">
            {BOOTH.countdownOptions.map((n) => (
              <button
                key={n}
                onClick={() => onChange({ ...settings, countdown: n })}
                className={`chip ${settings.countdown === n ? "chip-active" : ""}`}
              >
                {n} detik
              </button>
            ))}
          </div>
        </div>
        <button
          className="bento flex flex-col items-center justify-center bg-accent text-white transition hover:bg-accent-strong active:scale-[0.98]"
          onClick={onNext}
        >
          <span className="text-3xl font-black">Mulai Foto →</span>
          <span className="text-sm opacity-70">atau tekan spasi</span>
        </button>
      </section>
    </main>
  );
}
