import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { BOOTH } from "@/config/booth";
import type { LayoutPreset } from "@/config/layouts";
import { getSlots } from "@/config/layouts";
import { drawCover, loadImage, type Photo } from "./compose";
import { drawSticker, type PlacedSticker } from "./stickers";

/**
 * Tiap frame GIF = satu foto seukuran slot. Tiap stiker dipetakan ke slot terdekat
 * dari titik tengahnya, lalu digambar di semua frame di posisi relatif yang sama.
 * Frame overlay tidak ikut ke GIF karena desainnya untuk ukuran strip penuh.
 */
export async function makeGif(
  layout: LayoutPreset,
  photos: Photo[],
  filterCss: string,
  stickers: PlacedSticker[],
): Promise<Blob> {
  const slots = getSlots(layout, photos.length);
  const slotW = slots[0].width;
  const slotH = slots[0].height;
  const scale = Math.min(1, BOOTH.gif.maxWidth / slotW);
  const w = Math.round(slotW * scale);
  const h = Math.round(slotH * scale);

  const mapped = await Promise.all(
    stickers.map(async (s) => {
      // Slot terdekat dari titik tengah stiker (0 kalau di dalam slot).
      const dist = (r: (typeof slots)[number]) =>
        Math.hypot(
          Math.max(r.x - s.x, 0, s.x - (r.x + r.width)),
          Math.max(r.y - s.y, 0, s.y - (r.y + r.height)),
        );
      const slot = slots.reduce((a, b) => (dist(b) < dist(a) ? b : a));
      const img = await loadImage(s.src);
      return img ? { s, slot, img } : null;
    }),
  );

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const gif = GIFEncoder();

  for (const photo of photos) {
    ctx.clearRect(0, 0, w, h);
    drawCover(ctx, photo, { x: 0, y: 0, width: w, height: h }, filterCss);
    for (const m of mapped) {
      if (m) drawSticker(ctx, m.img, m.s, { x: m.slot.x, y: m.slot.y }, scale);
    }
    const { data } = ctx.getImageData(0, 0, w, h);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), w, h, {
      palette,
      delay: BOOTH.gif.frameDelayMs,
    });
    // Kasih napas ke UI di antara frame.
    await new Promise((r) => setTimeout(r, 0));
  }

  gif.finish();
  return new Blob([gif.bytes() as BlobPart], { type: "image/gif" });
}
