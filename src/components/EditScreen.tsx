"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type Konva from "konva";
import { getFilter } from "@/config/filters";
import { getLayout } from "@/config/layouts";
import { STICKERS } from "@/config/stickers";
import { composeLayout, loadImage, type Photo } from "@/lib/compose";
import { downloadBlob, downloadUrl, timestampName } from "@/lib/browser";
import { makeGif } from "@/lib/gif";
import type { PlacedSticker } from "@/lib/stickers";
import FilterBar from "./FilterBar";
import { STICKER_DRAG_TYPE } from "./sticker-drag";
import type { Settings } from "./Booth";

const StickerEditor = dynamic(() => import("./StickerEditor"), {
  ssr: false,
  loading: () => <div className="opacity-50">Memuat editor…</div>,
});

export default function EditScreen({
  photos,
  settings,
  onFilterChange,
  onBack,
  onDone,
}: {
  photos: Photo[];
  settings: Settings;
  onFilterChange: (id: string) => void;
  onBack: () => void;
  onDone: () => void;
}) {
  const layout = getLayout(settings.layoutId);
  const filterCss = getFilter(settings.filterId).css;

  const [frameId, setFrameId] = useState(layout.frames[layout.frames.length - 1].id);
  const [base, setBase] = useState<HTMLCanvasElement | null>(null);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [scale, setScale] = useState(0.3);
  const [busy, setBusy] = useState<"png" | "gif" | null>(null);
  const [missingFrames, setMissingFrames] = useState<Set<string>>(new Set());

  const stageRef = useRef<Konva.Stage | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const frame = layout.frames.find((f) => f.id === frameId) ?? layout.frames[0];

  // Cek frame mana yang file-nya ada, biar tombolnya bisa ditandai.
  useEffect(() => {
    let alive = true;
    void Promise.all(
      layout.frames.map(async (f) => (f.src && !(await loadImage(f.src)) ? f.id : null)),
    ).then((ids) => {
      if (!alive) return;
      const missing = new Set(ids.filter((x): x is string => !!x));
      setMissingFrames(missing);
      setFrameId((id) => (missing.has(id) ? "none" : id));
    });
    return () => {
      alive = false;
    };
  }, [layout]);

  useEffect(() => {
    let alive = true;
    void composeLayout(layout, photos, filterCss, frame.src).then((c) => alive && setBase(c));
    return () => {
      alive = false;
    };
  }, [layout, photos, filterCss, frame.src]);

  // Skala stage supaya pas di area tengah.
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      setScale(Math.min(width / layout.width, height / layout.height));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout]);

  const addSticker = async (src: string, x = layout.width / 2, y = layout.height / 2) => {
    const img = await loadImage(src);
    if (!img) return;
    const target = layout.width * 0.3;
    const ratio = img.naturalWidth / img.naturalHeight || 1;
    const width = ratio >= 1 ? target : target * ratio;
    const height = ratio >= 1 ? target / ratio : target;
    const key = crypto.randomUUID();
    setStickers((prev) => [...prev, { key, src, x, y, width, height, rotation: 0, scaleX: 1, scaleY: 1 }]);
    setSelectedKey(key);
  };

  const removeSelected = () => {
    if (!selectedKey) return;
    setStickers((prev) => prev.filter((s) => s.key !== selectedKey));
    setSelectedKey(null);
  };

  const removeRef = useRef(removeSelected);
  useEffect(() => {
    removeRef.current = removeSelected;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Delete" || e.code === "Backspace") removeRef.current();
      if (e.code === "Escape") setSelectedKey(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const exportPng = async () => {
    const stage = stageRef.current;
    if (!stage) return;
    setBusy("png");
    try {
      const transformers = stage.find("Transformer");
      transformers.forEach((t) => t.hide());
      const url = stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 / scale });
      transformers.forEach((t) => t.show());
      downloadUrl(url, timestampName("png"));
    } finally {
      setBusy(null);
    }
  };

  const exportGif = async () => {
    setBusy("gif");
    try {
      downloadBlob(await makeGif(layout, photos, filterCss, stickers), timestampName("gif"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="flex min-h-0 flex-1 gap-6 p-6 pt-16">
      {/* Tray stiker */}
      <aside className="flex w-44 shrink-0 flex-col gap-3">
        <h3 className="font-semibold">Stiker</h3>
        <p className="text-xs opacity-50">Drag ke foto, atau klik buat tempel di tengah.</p>
        <div className="grid min-h-0 grid-cols-2 gap-2 overflow-y-auto pr-1">
          {STICKERS.map((s) => (
            <button
              key={s.id}
              title={s.name}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(STICKER_DRAG_TYPE, s.src);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => void addSticker(s.src)}
              className="aspect-square rounded-xl bg-white/5 p-2 transition hover:bg-white/15"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={s.name} className="pointer-events-none h-full w-full object-contain" />
            </button>
          ))}
          {STICKERS.length === 0 && <p className="col-span-2 text-sm opacity-50">Belum ada stiker di config.</p>}
        </div>
      </aside>

      {/* Kanvas */}
      <div ref={boxRef} className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
        <StickerEditor
          layout={layout}
          base={base}
          scale={scale}
          stickers={stickers}
          selectedKey={selectedKey}
          onSelect={setSelectedKey}
          onChange={(s) => setStickers((prev) => prev.map((p) => (p.key === s.key ? s : p)))}
          onDropSticker={(src, x, y) => void addSticker(src, x, y)}
          stageRef={stageRef}
        />
      </div>

      {/* Panel kanan */}
      <aside className="flex w-64 shrink-0 flex-col gap-6">
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold">Filter</h3>
          <div className="[&>div]:justify-start">
            <FilterBar value={settings.filterId} onChange={onFilterChange} />
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="font-semibold">Frame</h3>
          <div className="flex flex-wrap gap-2">
            {layout.frames.map((f) => (
              <button
                key={f.id}
                disabled={missingFrames.has(f.id)}
                title={missingFrames.has(f.id) ? `File ${f.src} belum ada` : undefined}
                onClick={() => setFrameId(f.id)}
                className={`chip ${frame.id === f.id ? "chip-active" : ""}`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="font-semibold">Stiker terpilih</h3>
          <button className="btn-ghost" disabled={!selectedKey} onClick={removeSelected}>
            🗑 Hapus (Del)
          </button>
        </section>

        <section className="mt-auto flex flex-col gap-2">
          <button className="btn-primary" disabled={!!busy || !base} onClick={() => void exportPng()}>
            {busy === "png" ? "Menyimpan…" : "⬇ Download PNG"}
          </button>
          <button className="btn-ghost" disabled={!!busy} onClick={() => void exportGif()}>
            {busy === "gif" ? "Bikin GIF…" : "⬇ Download GIF"}
          </button>
          <div className="mt-4 flex gap-2">
            <button className="btn-ghost flex-1" onClick={onBack}>
              ← Review
            </button>
            <button className="btn-ghost flex-1" onClick={onDone}>
              Selesai ✓
            </button>
          </div>
        </section>
      </aside>
    </main>
  );
}
