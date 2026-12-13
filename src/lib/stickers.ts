/** Stiker yang ditempel di editor, dalam koordinat output penuh (bukan koordinat layar). */
export type PlacedSticker = {
  key: string;
  src: string;
  /** Titik tengah stiker. */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
};

/** Gambar stiker ke canvas. `offset` dan `scale` memetakan koordinat output ke canvas tujuan. */
export function drawSticker(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  s: PlacedSticker,
  offset = { x: 0, y: 0 },
  scale = 1,
) {
  ctx.save();
  ctx.translate((s.x - offset.x) * scale, (s.y - offset.y) * scale);
  ctx.rotate((s.rotation * Math.PI) / 180);
  ctx.scale(s.scaleX * scale, s.scaleY * scale);
  ctx.drawImage(img, -s.width / 2, -s.height / 2, s.width, s.height);
  ctx.restore();
}
