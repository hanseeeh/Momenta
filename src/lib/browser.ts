import { BOOTH } from "@/config/booth";

export function downloadUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  downloadUrl(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function timestampName(ext: string) {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `momenta-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.${ext}`;
}

let audioCtx: AudioContext | null = null;

/** Bunyi shutter sintetis, dipakai kalau file shutter belum ada. */
function synthShutter() {
  audioCtx ??= new AudioContext();
  const ctx = audioCtx;
  const len = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = 0.6;
  src.connect(gain).connect(ctx.destination);
  src.start();
}

let shutterAvailable: boolean | null = null;

export function playShutter() {
  if (shutterAvailable === false) return synthShutter();
  const audio = new Audio(BOOTH.shutterSound);
  audio
    .play()
    .then(() => {
      shutterAvailable = true;
    })
    .catch(() => {
      shutterAvailable = false;
      synthShutter();
    });
}

/** Cetak satu gambar di ukuran fisik tertentu (inci), tanpa margin. */
export function printImage(url: string, widthIn: number, heightIn: number) {
  const style = document.createElement("style");
  style.textContent = `
    @page { size: ${widthIn}in ${heightIn}in; margin: 0; }
    @media print {
      body > *:not(#print-root) { display: none !important; }
      #print-root { display: block !important; }
    }`;
  const root = document.createElement("div");
  root.id = "print-root";
  root.style.display = "none";
  const img = new Image();
  img.style.cssText = `width:${widthIn}in;height:${heightIn}in;display:block`;
  root.appendChild(img);
  document.head.appendChild(style);
  document.body.appendChild(root);

  const cleanup = () => {
    style.remove();
    root.remove();
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  img.onload = () => window.print();
  img.src = url;
}

export function toggleFullscreen() {
  // Browser bisa nolak (mis. bukan dari klik user); jangan sampai jadi error di console.
  const p = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen({ navigationUI: "hide" });
  p.catch(() => {});
}
