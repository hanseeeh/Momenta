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
let shutterBuffer: Promise<AudioBuffer | null> | null = null;

function getAudioCtx() {
  audioCtx ??= new AudioContext();
  return audioCtx;
}

export function primeShutter() {
  const ctx = getAudioCtx();
  void ctx.resume();
  shutterBuffer ??= fetch(BOOTH.shutterSound)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((data) => ctx.decodeAudioData(data))
    .catch(() => null);
  return shutterBuffer;
}

function playBuffer(buffer: AudioBuffer, volume = 1) {
  const ctx = getAudioCtx();
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  src.connect(gain).connect(ctx.destination);
  src.start();
}

function synthShutter() {
  const ctx = getAudioCtx();
  const len = Math.floor(ctx.sampleRate * 0.12);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  playBuffer(buffer, 0.6);
}

export function playShutter() {
  void primeShutter().then((buffer) => (buffer ? playBuffer(buffer) : synthShutter()));
}

export function toggleFullscreen() {
  const p = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen({ navigationUI: "hide" });
  p.catch(() => {});
}
