"use client";

import { useEffect, useRef, useState } from "react";
import { BOOTH } from "@/config/booth";
import { getFilter } from "@/config/filters";
import { getLayout, getSlots } from "@/config/layouts";
import { grabFrame, type Photo } from "@/lib/compose";
import { playShutter } from "@/lib/browser";
import FilterBar from "./FilterBar";
import type { Settings } from "./Booth";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function CaptureScreen({
  settings,
  targets,
  total,
  onFilterChange,
  onShot,
  onDone,
  onCancel,
}: {
  settings: Settings;
  targets: number[];
  total: number;
  onFilterChange: (id: string) => void;
  onShot: (index: number, photo: Photo) => void;
  onDone: () => void;
  onCancel: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const aliveRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [flashKey, setFlashKey] = useState(0);

  const slot = getSlots(getLayout(settings.layoutId), total)[0];
  const filterCss = getFilter(settings.filterId).css;
  const isRetake = targets.length < total;

  useEffect(() => {
    aliveRef.current = true;
    // Flag lokal per efek: di StrictMode efek ini jalan dua kali.
    let alive = true;
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: "user" },
        audio: false,
      })
      .then(async (s) => {
        stream = s;
        if (!alive || !videoRef.current) return s.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = s;
        await videoRef.current.play();
        if (alive) setReady(true);
      })
      .catch((e: unknown) => {
        const name = e instanceof DOMException ? e.name : "";
        if (!alive || name === "AbortError") return;
        setError(
          name === "NotAllowedError"
            ? "Akses kamera ditolak. Izinkan kamera di browser, lalu muat ulang."
            : name === "NotFoundError"
              ? "Kamera tidak ditemukan."
              : "Kamera tidak bisa dibuka. Pastikan tidak dipakai aplikasi lain.",
        );
      });
    return () => {
      alive = false;
      aliveRef.current = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const run = async () => {
    const video = videoRef.current;
    if (!ready || running || !video) return;
    setRunning(true);
    for (let n = 0; n < targets.length; n++) {
      setCurrent(n);
      for (let c = settings.countdown; c > 0; c--) {
        setCount(c);
        await sleep(1000);
        if (!aliveRef.current) return;
      }
      setCount(null);
      setFlashKey((k) => k + 1);
      playShutter();
      onShot(targets[n], grabFrame(video));
      await sleep(BOOTH.shotIntervalMs);
      if (!aliveRef.current) return;
    }
    onDone();
  };

  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        void runRef.current();
      }
      if (e.code === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <div
        className="relative overflow-hidden rounded-2xl bg-black shadow-2xl"
        style={{ aspectRatio: `${slot.width} / ${slot.height}`, height: "min(72dvh, 900px)", maxWidth: "90vw" }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className="h-full w-full object-cover"
          style={{ filter: filterCss, transform: "scaleX(-1)" }}
        />

        {!ready && !error && (
          <div className="absolute inset-0 grid place-items-center opacity-60">Membuka kamera…</div>
        )}
        {error && (
          <div className="absolute inset-0 grid place-items-center p-8 text-center text-red-300">
            {error}
          </div>
        )}

        {count !== null && (
          <div
            key={`count-${count}`}
            className="countdown absolute inset-0 grid place-items-center text-[12rem] font-black text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]"
          >
            {count}
          </div>
        )}
        {flashKey > 0 && <div key={`flash-${flashKey}`}className="flash pointer-events-none absolute inset-0 bg-white" />}

        {running && (
          <div className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/50 px-4 py-1 text-sm">
            {isRetake ? `Retake foto ${targets[0] + 1}` : `Foto ${current + 1} / ${targets.length}`}
          </div>
        )}
      </div>

      <FilterBar value={settings.filterId} onChange={onFilterChange} disabled={running} />

      {!running && (
        <div className="flex flex-col items-center gap-2">
          <button className="btn-primary text-xl" disabled={!ready} onClick={() => void run()}>
            {isRetake ? "Retake" : `Ambil ${targets.length} foto`}
          </button>
          <span className="text-sm opacity-40">Spasi = mulai · Esc = batal</span>
        </div>
      )}
    </main>
  );
}
