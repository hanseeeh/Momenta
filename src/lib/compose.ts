import type { LayoutPreset, Rect } from "@/config/layouts";
import { getSlots } from "@/config/layouts";

export type Photo = HTMLCanvasElement;

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

/** Load gambar sekali; resolve null kalau file tidak ada (mis. frame belum dibuat). */
export function loadImage(src: string): Promise<HTMLImageElement | null> {
  let p = imageCache.get(src);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    imageCache.set(src, p);
  }
  return p;
}

/** Ambil frame video apa adanya (tidak di-mirror, tanpa filter). */
export function grabFrame(video: HTMLVideoElement): Photo {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d")!.drawImage(video, 0, 0);
  return canvas;
}

/** Gambar sumber ke rect tujuan dengan center-crop (setara object-fit: cover). */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource & { width: number; height: number },
  dest: Rect,
  filterCss = "none",
) {
  const srcRatio = src.width / src.height;
  const destRatio = dest.width / dest.height;
  let sw = src.width;
  let sh = src.height;
  if (srcRatio > destRatio) sw = sh * destRatio;
  else sh = sw / destRatio;
  const sx = (src.width - sw) / 2;
  const sy = (src.height - sh) / 2;
  ctx.save();
  ctx.filter = filterCss;
  ctx.drawImage(src, sx, sy, sw, sh, dest.x, dest.y, dest.width, dest.height);
  ctx.restore();
}

/** Susun foto + frame jadi strip/grid ukuran output penuh. Stiker ditambah di editor. */
export async function composeLayout(
  layout: LayoutPreset,
  photos: Photo[],
  filterCss: string,
  frameSrc: string | null,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = layout.background;
  ctx.fillRect(0, 0, layout.width, layout.height);

  getSlots(layout, photos.length).forEach((slot, i) => drawCover(ctx, photos[i], slot, filterCss));

  if (frameSrc) {
    const frame = await loadImage(frameSrc);
    if (frame) ctx.drawImage(frame, 0, 0, layout.width, layout.height);
  }
  return canvas;
}
