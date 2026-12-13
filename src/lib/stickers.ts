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
