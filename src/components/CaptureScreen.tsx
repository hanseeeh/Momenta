"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { BOOTH } from "@/config/booth";
import type { FrameDef } from "@/config/frames";
import { grabFrame, type Photo } from "@/lib/compose";
import { playShutter } from "@/lib/browser";
import FramePreview, { FitBox } from "./FramePreview";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Jarak antar dua strip di preview review, relatif ke lebar satu strip. */
const STRIP_GAP = 0.1;

/** Urutan acak 0..n-1 yang dijamin beda dari urutan aslinya (kalau n > 1). */
function shuffledOrder(n: number) {
  const order = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return order;
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((v, i) => v === i));
  return order;
}

type Phase = "idle" | "countdown" | "review";

export default function CaptureScreen({
  frame,
  photos,
  onAccept,
  onDone,
  onBack,
}: {
  frame: FrameDef;
  photos: (Photo | null)[];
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
  // Strip kedua: foto yang sama, posisinya diacak (sekali per sesi foto).
  const [order] = useState(() => shuffledOrder(total));
  const slot = frame.slots[index];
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
    // Kamera yang diblokir/privasi kadang "jalan" tapi tidak ngirim gambar (0×0).
    if (!video.videoWidth || !video.videoHeight) {
      setPhase("idle");
      setError("Kamera tidak mengirim gambar. Cek penutup kamera atau izin kamera di Windows, lalu muat ulang.");
      return;
    }
    setFlashKey((k) => k + 1);
    playShutter();
    setPending(grabFrame(video));
    setPhase("review");
  };

  // Ulangi: buang hasil, balik ke kamera; jepret lagi nunggu tombol Mulai Foto.
  const retake = () => {
    if (phase !== "review") return;
    setPending(null);
    setPhase("idle");
  };

  const accept = () => {
    if (phase !== "review" || !pending) return;
    onAccept(index, pending);
    setPending(null);
    setPhase("idle");
    if (isLast) onDone();
    else setIndex(index + 1);
  };

  // Shortcut: spasi/enter = jepret / lanjut, R = ulangi.
  const keysRef = useRef({ shoot, accept, retake, phase });
  useEffect(() => {
    keysRef.current = { shoot, accept, retake, phase };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keysRef.current;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (k.phase === "review") k.accept();
        else void k.shoot();
      }
      if (e.code === "KeyR") k.retake();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const shown = photos.map((p, i) => (i === index && pending ? pending : p));

  return (
    <main className="flex min-h-0 flex-1 flex-col items-center gap-3">
      {/* Preview kamera di tengah (tetap ter-mount saat review biar stream tidak putus) */}
      <div className={`min-h-0 w-full flex-1 items-center justify-center ${phase === "review" ? "hidden" : "flex"}`}>
        <FitBox
          ratio={slot.width / slot.height}
          innerClassName="relative overflow-hidden rounded-3xl bg-black shadow-2xl ring-4 ring-white"
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />

          {/* Progress: thumbnail tiap slot, menumpang di pojok preview */}
          <div className="absolute left-4 top-4 z-10 flex items-center gap-3 rounded-2xl bg-black/45 px-3 py-2 text-white backdrop-blur">
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Foto {index + 1} / {total}
            </span>
            <div className="flex gap-1.5">
              {shown.map((p, i) => (
                <div
                  key={i}
                  className={`grid h-9 w-12 place-items-center overflow-hidden rounded-md border-2 text-xs font-bold transition ${
                    i === index ? "border-highlight" : p ? "border-white/80" : "border-white/30 bg-white/10"
                  }`}
                >
                  {p ? <img src={p.url} alt="" className="h-full w-full object-cover" /> : i + 1}
                </div>
              ))}
            </div>
          </div>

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
            <div key={`flash-${flashKey}`} className="flash pointer-events-none fixed inset-0 z-50 bg-white" />
          )}
        </FitBox>
      </div>

      {/* Review: foto langsung ditaruh di frame, 2 strip (strip kedua urutannya diacak) */}
      {phase === "review" && (
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <FitBox ratio={(frame.width * (2 + STRIP_GAP)) / frame.height}>
            <div
              className="grid h-full grid-cols-2"
              style={{ columnGap: `${(STRIP_GAP / (2 + STRIP_GAP)) * 100}%` }}
            >
              <FramePreview frame={frame} photos={shown} />
              <FramePreview frame={frame} photos={order.map((i) => shown[i] ?? null)} />
            </div>
          </FitBox>
        </div>
      )}

      {/* Aksi */}
      <div className="flex h-16 shrink-0 items-center gap-3">
        {phase === "review" ? (
          <>
            <span className="mr-2 text-lg font-semibold text-white drop-shadow">
              Foto {index + 1} / {total} · Udah oke?
            </span>
            <button className="btn-ghost h-14 min-w-44 text-lg" onClick={retake}>
              Ulangi
            </button>
            <button className="btn-primary h-14 min-w-44" onClick={accept}>
              {isLast ? "Selesai" : "Lanjut"}
            </button>
          </>
        ) : phase === "countdown" ? (
          <span className="text-lg font-semibold uppercase tracking-[0.2em] text-white drop-shadow">Siap-siap…</span>
        ) : (
          <>
            {index === 0 && (
              <button
                className="h-14 px-5 text-sm font-semibold uppercase tracking-widest text-white/80 transition hover:text-white"
                onClick={onBack}
              >
                Ganti frame
              </button>
            )}
            <button className="btn-primary h-14 min-w-56" disabled={!ready} onClick={() => void shoot()}>
              Mulai Foto
            </button>
          </>
        )}
      </div>
    </main>
  );
}
