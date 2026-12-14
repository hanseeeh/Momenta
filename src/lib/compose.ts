import type { FrameDef, Rect } from "@/config/frames";

export type Photo = { canvas: HTMLCanvasElement; url: string };

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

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

export function grabFrame(video: HTMLVideoElement): Photo {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d")!.drawImage(video, 0, 0);
  return { canvas, url: canvas.toDataURL("image/jpeg", 0.85) };
}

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

export function renderPhoto(photo: Photo, filterCss: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = photo.canvas.width;
  canvas.height = photo.canvas.height;
  const ctx = canvas.getContext("2d")!;
  ctx.filter = filterCss;
  ctx.drawImage(photo.canvas, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png"),
  );
}

export async function composeStrips(
  frame: FrameDef,
  photos: Photo[],
  order: number[],
  filterCss: string,
): Promise<HTMLCanvasElement> {
  const [left, right] = await Promise.all([
    composeFrame(frame, photos, filterCss),
    composeFrame(frame, order.map((i) => photos[i]), filterCss),
  ]);

  const width = frame.width * 2;
  const height = frame.height;
  const margin = Math.round(frame.width * 0.03);
  const gap = margin * 2;
  const scale = (width - margin * 2 - gap) / width;
  const stripW = frame.width * scale;
  const stripH = frame.height * scale;
  const top = (height - stripH) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(left, margin, top, stripW, stripH);
  ctx.drawImage(right, margin + stripW + gap, top, stripW, stripH);

  ctx.strokeStyle = "#b8b8b8";
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.stroke();
  return canvas;
}
