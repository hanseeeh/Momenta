"use client";

import { useEffect, useRef } from "react";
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
    <main className="stagger grid min-h-0 flex-1 grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-4">
      <section className="bento row-span-2 flex min-h-0 flex-col">
        <h2 className="bento-title">Preview</h2>
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-card-muted p-6">
          <div key={frame.id} className="anim-pop flex h-full w-full items-center justify-center">
            <FramePreview frame={frame} />
          </div>
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="text-2xl font-black">{frame.name}</div>
          <div className="text-sm text-foreground/50">
            {frame.slots.length} foto · {Math.round((frame.width / frame.dpi) * 2.54)}×{Math.round((frame.height / frame.dpi) * 2.54)} cm
          </div>
        </div>
      </section>
      <section className="bento flex min-h-0 flex-col">
        <h2 className="bento-title">Pilih Frame</h2>
        <div className="grid min-h-0 flex-1 auto-rows-[15rem] grid-cols-3 content-start gap-3 overflow-y-auto p-1.5">
          {FRAMES.map((f) => {
            const active = f.id === frame.id;
            return (
              <button
                key={f.id}
                onClick={() => onChange({ ...settings, frameId: f.id })}
                className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border-[3px] p-3 transition duration-200 hover:-translate-y-1 active:scale-95 ${
                  active ? "border-accent bg-card-muted" : "border-transparent bg-card-muted/50 hover:border-accent-soft"
                }`}
              >
                <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                  <FramePreview frame={f} />
                </div>
                <span className="w-full truncate text-center text-sm font-bold">{f.name}</span>
              </button>
            );
          })}
        </div>
      </section>
      <button
        className="bento flex items-center justify-center bg-accent py-8 text-white ring-0 transition duration-200 hover:-translate-y-1 hover:bg-accent-strong active:scale-[0.98]"
        onClick={onNext}
      >
        <span className="text-3xl font-black">Mulai Foto</span>
      </button>
    </main>
  );
}
