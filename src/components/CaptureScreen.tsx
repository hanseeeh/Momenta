"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { BOOTH } from "@/config/booth";
import { getFilter } from "@/config/filters";
import type { FrameDef } from "@/config/frames";
import { grabFrame, type Photo } from "@/lib/compose";
import { playShutter } from "@/lib/browser";
import FilterBar from "./FilterBar";
import FramePreview, { FitBox } from "./FramePreview";
import type { Settings } from "./Booth";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Phase = "idle" | "countdown" | "review";

export default function CaptureScreen({
  frame,
  settings,
  photos,
  onFilterChange,
  onAccept,
  onDone,
  onBack,
}: {
  frame: FrameDef;
  settings: Settings;
  photos: (Photo | null)[];
  onFilterChange: (id: string) => void;
  onAccept: (index: number, photo: Photo) => void;
  onDone: () => void;
  onBack: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const aliveRef = useRef(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(() => Math.max(0, photos.findIndex((p) => !p)));
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState<number | null>(null);
  const [pending, setPending] = useState<Photo | null>(null);
  const [flashKey, setFlashKey] = useState(0);

  const total = frame.slots.length;
  const slot = frame.slots[index];
  const filterCss = getFilter(settings.filterId).css;
  const isLast = index === total - 1;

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

  const shoot = async () => {
    const video = videoRef.current;
    if (!ready || phase === "countdown" || !video) return;
    setPending(null);
    setPhase("countdown");
    for (let c = BOOTH.countdownSeconds; c > 0; c--) {
      setCount(c);
      await sleep(1000);
      if (!aliveRef.current) return;
    }
    setCount(null);
    setFlashKey((k) => k + 1);
    playShutter();
    setPending(grabFrame(video));
    setPhase("review");
  };

  const accept = () => {
    if (phase !== "review" || !pending) return;
    onAccept(index, pending);
    setPending(null);
    setPhase("idle");
    if (isLast) onDone();
    else setIndex(index + 1);
  };

  // Shortcut: spasi = jepret / oke, R = retake.
  const keysRef = useRef({ shoot, accept, phase });
  useEffect(() => {
    keysRef.current = { shoot, accept, phase };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keysRef.current;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (k.phase === "review") k.accept();
        else void k.shoot();
      }
      if (e.code === "KeyR" && k.phase === "review") void k.shoot();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const shown = photos.map((p, i) => (i === index && pending ? pending : p));

  return (
    <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_340px] gap-4">
      {/* Kamera */}
      <section className="bento flex min-h-0 flex-col">
        <div className="flex items-baseline justify-between">
          <h2 className="bento-title">Foto {index + 1} dari {total}</h2>
          <span className="text-sm text-foreground/50">
            {phase === "review" ? "Oke atau ulang?" : "Lihat ke kamera"}
          </span>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-card-muted p-4">
          <FitBox
            ratio={slot.width / slot.height}
            innerClassName="relative overflow-hidden rounded-2xl bg-black shadow-xl"
          >
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
              style={{ filter: filterCss, transform: "scaleX(-1)" }}
            />

            {pending && (
              <img
                src={pending.url}
                alt="Hasil foto"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ filter: filterCss }}
              />
            )}

            {!ready && !error && (
              <div className="absolute inset-0 grid place-items-center text-white/70">Membuka kamera…</div>
            )}
            {error && (
              <div className="absolute inset-0 grid place-items-center p-8 text-center text-red-300">{error}</div>
            )}
            {count !== null && (
              <div
                key={`count-${count}`}
                className="countdown absolute inset-0 grid place-items-center text-[12rem] font-black text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)]"
              >
                {count}
              </div>
            )}
            {flashKey > 0 && (
              <div key={`flash-${flashKey}`} className="flash pointer-events-none absolute inset-0 bg-white" />
            )}
          </FitBox>
        </div>
      </section>

      {/* Panel kanan */}
      <aside className="flex min-h-0 flex-col gap-4">
        <section className="bento flex min-h-0 flex-1 flex-col">
          <h2 className="bento-title">Progress</h2>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <FramePreview
              frame={frame}
              photos={shown}
              filterCss={filterCss}
              activeSlot={index}
             
            />
          </div>
        </section>

        <section className="bento">
          <h2 className="bento-title">Filter</h2>
          <FilterBar value={settings.filterId} onChange={onFilterChange} disabled={phase === "countdown"} />
        </section>

        <section className="bento flex flex-col gap-2">
          {phase === "review" ? (
            <>
              <button className="btn-primary" onClick={accept}>
                {isLast ? "Oke, selesai ✓" : "Oke, lanjut →"}
              </button>
              <button className="btn-ghost" onClick={() => void shoot()}>
                ↻ Ulangi foto ini
              </button>
              <p className="text-center text-xs text-foreground/40">Spasi = oke · R = ulangi</p>
            </>
          ) : (
            <>
              <button className="btn-primary" disabled={!ready || phase === "countdown"} onClick={() => void shoot()}>
                {phase === "countdown" ? "Siap-siap…" : "📸 Jepret"}
              </button>
              <button className="btn-ghost" disabled={phase === "countdown"} onClick={onBack}>
                ← Ganti frame
              </button>
              <p className="text-center text-xs text-foreground/40">Spasi = jepret</p>
            </>
          )}
        </section>
      </aside>
    </main>
  );
}
