import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { BOOTH } from "@/config/booth";
import type { FrameDef } from "@/config/frames";
import { drawCover, type Photo } from "./compose";

/**
 * Tiap frame GIF = satu foto, rasio slot pertama.
 * Overlay frame tidak ikut karena desainnya untuk ukuran cetak penuh.
 */
export async function makeGif(
  frame: FrameDef,
  photos: Photo[],
  filterCss: string,
): Promise<Blob> {
  const ref = frame.slots[0];
  const scale = Math.min(1, BOOTH.gif.maxWidth / ref.width);
  const w = Math.round(ref.width * scale);
  const h = Math.round(ref.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const gif = GIFEncoder();

  for (const photo of photos) {
    ctx.clearRect(0, 0, w, h);
    drawCover(ctx, photo.canvas, { x: 0, y: 0, width: w, height: h }, filterCss);
    const { data } = ctx.getImageData(0, 0, w, h);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), w, h, { palette, delay: BOOTH.gif.frameDelayMs });
    await new Promise((r) => setTimeout(r, 0));
  }

  gif.finish();
  return new Blob([gif.bytes() as BlobPart], { type: "image/gif" });
}
