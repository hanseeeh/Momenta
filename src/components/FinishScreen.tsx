"use client";

import { useEffect, useState } from "react";
import { FILTERS, getFilter } from "@/config/filters";
import type { FrameDef } from "@/config/frames";
import { composeStrips, renderPhoto, type Photo } from "@/lib/compose";
import { downloadBlob, downloadUrl, timestampName } from "@/lib/browser";
import { makeGif } from "@/lib/gif";
import { canvasToPdf } from "@/lib/pdf";
import PrintDialog from "./PrintDialog";
import StripPair from "./StripPair";
import type { Settings } from "./Booth";

export default function FinishScreen({
  frame,
  settings,
  photos,
  order,
  onFilterChange,
  onDone,
}: {
  frame: FrameDef;
  settings: Settings;
  photos: Photo[];
  order: number[];
  onFilterChange: (id: string) => void;
  onDone: () => void;
}) {
  const filterCss = getFilter(settings.filterId).css;

  const [base, setBase] = useState<HTMLCanvasElement | null>(null);
  const [gif, setGif] = useState<{ blob: Blob; url: string } | null>(null);
  const [printPreview, setPrintPreview] = useState<string | null>(null);
  const [savingPhotos, setSavingPhotos] = useState(false);

  useEffect(() => {
    let alive = true;
    void composeStrips(frame, photos, order, filterCss).then((c) => alive && setBase(c));
    return () => {
      alive = false;
    };
  }, [frame, photos, order, filterCss]);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      void makeGif(frame, photos, filterCss).then((blob) => {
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
  }, [frame, photos, filterCss]);

  const printPng = () => {
    if (printPreview) downloadUrl(printPreview, timestampName("png"));
    setPrintPreview(null);
  };

  const printPdf = () => {
    if (base) downloadBlob(canvasToPdf(base, base.width / frame.dpi, base.height / frame.dpi), timestampName("pdf"));
    setPrintPreview(null);
  };

  const savePhotos = async () => {
    setSavingPhotos(true);
    const stamp = timestampName("png").replace(/\.png$/, "");
    for (const [i, photo] of photos.entries()) {
      downloadBlob(await renderPhoto(photo, filterCss), `${stamp}-${i + 1}.png`);
      await new Promise((r) => setTimeout(r, 300));
    }
    setSavingPhotos(false);
  };

  return (
    <main className="stagger grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_380px] gap-4">
      <section className="bento flex min-h-0 flex-col">
        <div className="flex items-baseline justify-between">
          <h2 className="bento-title">Preview</h2>
          <span className="text-xs font-medium text-foreground/40">
            {frame.name} · {photos.length} foto
          </span>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-[22px] bg-card-muted p-6">
          <StripPair frame={frame} photos={photos} order={order} filterCss={filterCss} />
        </div>
      </section>
      <aside className="stagger grid min-h-0 grid-rows-[minmax(0,1fr)_auto_auto] gap-4">
        <section className="bento flex min-h-0 flex-col">
          <h2 className="bento-title">GIF</h2>
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[22px] bg-card-muted">
            {gif ? (
              <img src={gif.url} alt="Preview GIF" className="anim-pop max-h-full max-w-full rounded-2xl" />
            ) : (
              <span className="text-sm text-foreground/50">Bikin GIF…</span>
            )}
          </div>
        </section>
        <section className="bento">
          <h2 className="bento-title">Filter</h2>
          <div className="-m-1.5 grid max-h-[13.5rem] grid-cols-4 gap-2 overflow-y-auto p-1.5">
            {FILTERS.map((f) => {
              const active = f.id === settings.filterId;
              return (
                <button key={f.id} onClick={() => onFilterChange(f.id)} className="group flex flex-col items-center gap-1 transition duration-200 hover:-translate-y-1 active:scale-90">
                  <span
                    className={`block aspect-square w-full overflow-hidden rounded-2xl ring-2 transition ${
                      active ? "scale-105 ring-accent" : "ring-transparent group-hover:ring-accent-soft"
                    }`}
                  >
                    {photos[0] && (
                      <img src={photos[0].url} alt="" className="h-full w-full object-cover" style={{ filter: f.css }} />
                    )}
                  </span>
                  <span className={`text-xs font-semibold ${active ? "text-accent" : "text-foreground/60"}`}>
                    {f.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        <section className="bento flex flex-col gap-2">
          <button className="btn-primary anim-float h-14" disabled={!base} onClick={() => base && setPrintPreview(base.toDataURL("image/png"))}>
            Cetak
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-ghost" disabled={savingPhotos} onClick={() => void savePhotos()}>
              Simpan Foto
            </button>
            <button
              className="btn-ghost"
              disabled={!gif}
              onClick={() => gif && downloadBlob(gif.blob, timestampName("gif"))}
            >
              Simpan GIF
            </button>
          </div>
          <button
            className="py-2 text-sm font-semibold uppercase tracking-widest text-foreground/50 transition hover:text-foreground"
            onClick={onDone}
          >
            Selesai
          </button>
        </section>
      </aside>
      {printPreview && (
        <PrintDialog preview={printPreview} onPng={printPng} onPdf={printPdf} onClose={() => setPrintPreview(null)} />
      )}
    </main>
  );
}
