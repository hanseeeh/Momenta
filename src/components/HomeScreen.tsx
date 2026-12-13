"use client";

import { useEffect } from "react";
import { BOOTH } from "@/config/booth";
import { LAYOUTS, getLayout, getSlots } from "@/config/layouts";
import type { Settings } from "./Booth";

function LayoutThumb({ id, shots }: { id: Settings["layoutId"]; shots: number }) {
  const layout = getLayout(id);
  const slots = getSlots(layout, shots);
  return (
    <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="h-40 w-auto">
      <rect width={layout.width} height={layout.height} rx={24} fill="#fff" />
      {slots.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.width} height={s.height} rx={8} fill="#d4d4d8" />
      ))}
    </svg>
  );
}

export default function HomeScreen({
  settings,
  onChange,
  onStart,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onStart: () => void;
}) {
  const layout = getLayout(settings.layoutId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onStart]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 p-8">
      <div className="text-center">
        <h1 className="text-6xl font-black tracking-tight">Momenta Booth</h1>
        <p className="mt-2 opacity-60">Pilih layout, terus senyum.</p>
      </div>

      <div className="flex gap-5">
        {LAYOUTS.map((l) => {
          const active = l.id === settings.layoutId;
          return (
            <button
              key={l.id}
              onClick={() => onChange({ ...settings, layoutId: l.id, shots: l.shots.default })}
              className={`flex flex-col items-center gap-3 rounded-2xl border-2 p-5 transition ${
                active ? "border-amber-400 bg-white/10" : "border-white/10 hover:border-white/30"
              }`}
            >
              <LayoutThumb id={l.id} shots={active ? settings.shots : l.shots.default} />
              <span className="font-semibold">{l.name}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-8">
        {layout.shots.min !== layout.shots.max && (
          <label className="flex items-center gap-3">
            <span className="opacity-70">Jumlah foto</span>
            <div className="flex gap-1">
              {Array.from(
                { length: layout.shots.max - layout.shots.min + 1 },
                (_, i) => layout.shots.min + i,
              ).map((n) => (
                <button
                  key={n}
                  onClick={() => onChange({ ...settings, shots: n })}
                  className={`chip w-10 ${settings.shots === n ? "chip-active" : ""}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </label>
        )}
        <label className="flex items-center gap-3">
          <span className="opacity-70">Countdown</span>
          <div className="flex gap-1">
            {BOOTH.countdownOptions.map((n) => (
              <button
                key={n}
                onClick={() => onChange({ ...settings, countdown: n })}
                className={`chip ${settings.countdown === n ? "chip-active" : ""}`}
              >
                {n}s
              </button>
            ))}
          </div>
        </label>
      </div>

      <button className="btn-primary text-2xl" onClick={onStart}>
        Mulai
      </button>
      <p className="text-sm opacity-40">Tekan spasi buat mulai</p>
    </main>
  );
}
