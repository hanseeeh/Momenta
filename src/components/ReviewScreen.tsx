"use client";

import { useMemo } from "react";
import { getFilter } from "@/config/filters";
import { getLayout, getSlots } from "@/config/layouts";
import type { Photo } from "@/lib/compose";
import type { Settings } from "./Booth";

export default function ReviewScreen({
  photos,
  settings,
  onRetake,
  onRetakeAll,
  onNext,
}: {
  photos: (Photo | null)[];
  settings: Settings;
  onRetake: (index: number) => void;
  onRetakeAll: () => void;
  onNext: () => void;
}) {
  const slot = getSlots(getLayout(settings.layoutId), photos.length)[0];
  const filterCss = getFilter(settings.filterId).css;
  const urls = useMemo(() => photos.map((p) => p?.toDataURL("image/jpeg", 0.8) ?? null), [photos]);
  const complete = photos.every(Boolean);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8">
      <h2 className="text-3xl font-bold">Gimana hasilnya?</h2>

      <div className="flex max-w-full flex-wrap justify-center gap-5">
        {urls.map((url, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div
              className="overflow-hidden rounded-xl bg-white/5"
              style={{ aspectRatio: `${slot.width} / ${slot.height}`, height: photos.length > 2 ? "34dvh" : "50dvh" }}
            >
              {url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" style={{ filter: filterCss }} />
              )}
            </div>
            <button className="chip" onClick={() => onRetake(i)}>
              ↻ Retake {i + 1}
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button className="btn-ghost" onClick={onRetakeAll}>
          Ulang semua
        </button>
        <button className="btn-primary" disabled={!complete} onClick={onNext}>
          Lanjut hias →
        </button>
      </div>
    </main>
  );
}
