"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const OPTIONS = [
  { id: "pdf", label: "PDF", title: "Siap print", meta: "Kertas 10×15 cm" },
  { id: "png", label: "PNG", title: "Buat dibagikan", meta: "Gambar 1200×1800 px" },
] as const;

export default function PrintDialog({
  preview,
  onPng,
  onPdf,
  onClose,
}: {
  preview: string;
  onPng: () => void;
  onPdf: () => void;
  onClose: () => void;
}) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pick = { pdf: onPdf, png: onPng };

  return createPortal(
    <div
      className="anim-fade fixed inset-0 z-50 grid place-items-center bg-[#0b1a36]/70 p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="print-title"
        className="anim-pop grid w-full max-w-3xl grid-cols-[auto_1fr] overflow-hidden rounded-[28px] bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid place-items-center bg-card-muted px-10 py-8">
          <img
            src={preview}
            alt="Preview cetak"
            className="h-80 w-auto -rotate-2 rounded-sm bg-white shadow-[0_18px_40px_-12px_rgba(8,24,64,0.45)]"
          />
        </div>

        <div className="flex flex-col p-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-foreground/50">Cetak</p>
              <h2 id="print-title" className="mt-1 text-3xl font-black tracking-tight">
                Pilih format
              </h2>
            </div>
            <button
              aria-label="Tutup"
              className="grid h-10 w-10 place-items-center rounded-full text-foreground/50 transition hover:bg-card-muted hover:text-foreground"
              onClick={onClose}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="mt-8 flex flex-col divide-y divide-foreground/10 border-y border-foreground/10">
            {OPTIONS.map((o) => (
              <button
                key={o.id}
                onClick={pick[o.id]}
                className="group flex items-center gap-5 py-5 text-left transition"
              >
                <span className="w-20 text-3xl font-black tracking-tight text-foreground transition group-hover:text-accent">
                  {o.label}
                </span>
                <span className="flex flex-1 flex-col whitespace-nowrap">
                  <span className="text-sm font-semibold text-foreground">{o.title}</span>
                  <span className="text-xs text-foreground/50">{o.meta}</span>
                </span>
                <span className="rounded-full border border-foreground/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-foreground/50 transition group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  Unduh
                </span>
              </button>
            ))}
          </div>

          <p className="mt-auto pt-6 text-xs text-foreground/40">Tekan Esc buat batal</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
