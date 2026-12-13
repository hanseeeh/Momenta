import type { FrameDef, Rect } from "@/config/frames";

/** Foto mentah (tidak di-mirror, tanpa filter) + data URL buat thumbnail. */
export type Photo = { canvas: HTMLCanvasElement; url: string };

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

/** Load gambar sekali; resolve null kalau file tidak ada. */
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
  return { canvas, url: canvas.toDataURL("image/jpeg", 0.85) };
}

/** Gambar sumber ke rect tujuan dengan center-crop (setara object-fit: cover). */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  src: HTMLCanvasElement,
  dest: Rect,
  filterCss = "none",
) {
  const destRatio = dest.width / dest.height;
  let sw = src.width;
  let sh = src.height;
  if (sw / sh > destRatio) sw = sh * destRatio;
  else sh = sw / destRatio;
  ctx.save();
  ctx.filter = filterCss;
  ctx.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, dest.x, dest.y, dest.width, dest.height);
  ctx.restore();
}

/** Foto di slot masing-masing + overlay frame, ukuran output penuh. Stiker ditambah di editor. */
export async function composeFrame(
  frame: FrameDef,
  photos: Photo[],
  filterCss: string,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = frame.width;
  canvas.height = frame.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = frame.background;
  ctx.fillRect(0, 0, frame.width, frame.height);

  frame.slots.forEach((slot, i) => {
    if (photos[i]) drawCover(ctx, photos[i].canvas, slot, filterCss);
  });

  if (frame.src) {
    const overlay = await loadImage(frame.src);
    if (overlay) ctx.drawImage(overlay, 0, 0, frame.width, frame.height);
  }
  return canvas;
}
