import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { BOOTH } from "@/config/booth";
import type { FrameDef, Rect } from "@/config/frames";
import { drawCover, loadImage, type Photo } from "./compose";
import type { PlacedSticker } from "./stickers";

/** Jarak titik ke rect (0 kalau di dalam). */
function distance(r: Rect, x: number, y: number) {
  return Math.hypot(Math.max(r.x - x, 0, x - (r.x + r.width)), Math.max(r.y - y, 0, y - (r.y + r.height)));
}

/**
 * Tiap frame GIF = satu foto, rasio slot pertama. Tiap stiker dipetakan ke slot terdekat
 * dari titik tengahnya, lalu digambar di semua frame di posisi relatif yang sama.
 * Overlay frame tidak ikut karena desainnya untuk ukuran cetak penuh.
 */
export async function makeGif(
  frame: FrameDef,
  photos: Photo[],
  filterCss: string,
  stickers: PlacedSticker[],
): Promise<Blob> {
  const ref = frame.slots[0];
  const scale = Math.min(1, BOOTH.gif.maxWidth / ref.width);
  const w = Math.round(ref.width * scale);
  const h = Math.round(ref.height * scale);

  const mapped = (
    await Promise.all(
      stickers.map(async (s) => {
        const slot = frame.slots.reduce((a, b) => (distance(b, s.x, s.y) < distance(a, s.x, s.y) ? b : a));
        const img = await loadImage(s.src);
        return img ? { s, slot, img } : null;
      }),
    )
  ).filter((m) => m !== null);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const gif = GIFEncoder();

  for (const photo of photos) {
    ctx.clearRect(0, 0, w, h);
    drawCover(ctx, photo.canvas, { x: 0, y: 0, width: w, height: h }, filterCss);
    for (const { s, slot, img } of mapped) {
      const k = w / slot.width;
      ctx.save();
      ctx.translate(((s.x - slot.x) / slot.width) * w, ((s.y - slot.y) / slot.height) * h);
      ctx.rotate((s.rotation * Math.PI) / 180);
      ctx.scale(s.scaleX * k, s.scaleY * k);
      ctx.drawImage(img, -s.width / 2, -s.height / 2, s.width, s.height);
      ctx.restore();
    }
    const { data } = ctx.getImageData(0, 0, w, h);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), w, h, { palette, delay: BOOTH.gif.frameDelayMs });
    await new Promise((r) => setTimeout(r, 0));
  }

  gif.finish();
  return new Blob([gif.bytes() as BlobPart], { type: "image/gif" });
}
