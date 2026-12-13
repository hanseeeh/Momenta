"use client";

/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type Konva from "konva";
import { getFilter } from "@/config/filters";
import type { FrameDef } from "@/config/frames";
import { STICKERS } from "@/config/stickers";
import { composeFrame, loadImage, type Photo } from "@/lib/compose";
import { downloadBlob, downloadUrl, printImage, timestampName } from "@/lib/browser";
import { makeGif } from "@/lib/gif";
import type { PlacedSticker } from "@/lib/stickers";
import FilterBar from "./FilterBar";
import { STICKER_DRAG_TYPE } from "./sticker-drag";
import type { Settings } from "./Booth";

const StickerEditor = dynamic(() => import("./StickerEditor"), {
  ssr: false,
  loading: () => <div className="text-foreground/50">Memuat editor…</div>,
});

export default function FinishScreen({
  frame,
  settings,
  photos,
  onFilterChange,
  onDone,
}: {
  frame: FrameDef;
  settings: Settings;
  photos: Photo[];
  onFilterChange: (id: string) => void;
  onDone: () => void;
}) {
  const filterCss = getFilter(settings.filterId).css;

  const [base, setBase] = useState<HTMLCanvasElement | null>(null);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [scale, setScale] = useState(0.3);
  const [gif, setGif] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState<"print" | "png" | null>(null);

  const stageRef = useRef<Konva.Stage | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    void composeFrame(frame, photos, filterCss).then((c) => alive && setBase(c));
    return () => {
      alive = false;
    };
  }, [frame, photos, filterCss]);

  // GIF preview dibikin ulang (debounce) tiap filter/stiker berubah.
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      void makeGif(frame, photos, filterCss, stickers).then((blob) => {
        if (!alive) return;
        const url = URL.createObjectURL(blob);
        setGif((prev) => {
          if (prev) URL.revokeObjectURL(prev.url);
          return { blob, url };
        });
      });
    }, 400);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [frame, photos, filterCss, stickers]);

  // Skala stage supaya pas di kartu tengah.
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      setScale(Math.min(width / frame.width, height / frame.height) * 0.94);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [frame]);

  const addSticker = async (src: string, x = frame.width / 2, y = frame.height / 2) => {
    const img = await loadImage(src);
    if (!img) return;
    const target = Math.min(frame.width, frame.height) * 0.3;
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

  /** PNG resolusi penuh dari stage, tanpa kotak seleksi. */
  const renderPng = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    const transformers = stage.find("Transformer");
    transformers.forEach((t) => t.hide());
    const url = stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 / scale });
    transformers.forEach((t) => t.show());
    return url;
  };

  const doPrint = () => {
    const url = renderPng();
    if (!url) return;
    setBusy("print");
    printImage(url, frame.width / frame.dpi, frame.height / frame.dpi);
    setTimeout(() => setBusy(null), 1000);
  };

  const doDownloadPng = () => {
    const url = renderPng();
    if (url) downloadUrl(url, timestampName("png"));
  };

  return (
    <main className="grid min-h-0 flex-1 grid-cols-[200px_minmax(0,1fr)_320px] gap-4">
      {/* Tray stiker */}
      <aside className="bento flex min-h-0 flex-col">
        <h2 className="bento-title">Stiker</h2>
        <p className="mb-3 text-xs text-foreground/50">Drag ke foto, atau klik buat tempel di tengah.</p>
        <div className="grid min-h-0 grid-cols-2 content-start gap-2 overflow-y-auto pr-1">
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
              className="aspect-square rounded-2xl bg-card-muted p-2 transition hover:scale-105 hover:bg-accent-soft"
            >
              <img src={s.src} alt={s.name} className="pointer-events-none h-full w-full object-contain" />
            </button>
          ))}
        </div>
        <button className="btn-ghost mt-auto" disabled={!selectedKey} onClick={removeSelected}>
          🗑 Hapus stiker
        </button>
      </aside>

      {/* Editor */}
      <section className="bento flex min-h-0 flex-col">
        <h2 className="bento-title">Preview Cetak</h2>
        <div ref={boxRef} className="flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-card-muted">
          <StickerEditor
            layout={frame}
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
      </section>

      {/* Panel kanan */}
      <aside className="flex min-h-0 flex-col gap-4">
        <section className="bento flex min-h-0 flex-1 flex-col">
          <h2 className="bento-title">GIF</h2>
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-card-muted">
            {gif ? (
              <img src={gif.url} alt="Preview GIF" className="max-h-full max-w-full rounded-xl" />
            ) : (
              <span className="text-sm text-foreground/50">Bikin GIF…</span>
            )}
          </div>
        </section>

        <section className="bento">
          <h2 className="bento-title">Filter</h2>
          <FilterBar value={settings.filterId} onChange={onFilterChange} />
        </section>

        <section className="bento flex flex-col gap-2">
          <button className="btn-primary" disabled={!base || !!busy} onClick={doPrint}>
            🖨 Cetak
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost px-2" disabled={!base} onClick={doDownloadPng}>
              ⬇ PNG
            </button>
            <button
              className="btn-ghost px-2"
              disabled={!gif}
              onClick={() => gif && downloadBlob(gif.blob, timestampName("gif"))}
            >
              ⬇ GIF
            </button>
          </div>
          <button className="btn-ghost" onClick={onDone}>
            Selesai ✓
          </button>
        </section>
      </aside>
    </main>
  );
}
