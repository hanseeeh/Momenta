export type Rect = { x: number; y: number; width: number; height: number };

export type FrameOption = { id: string; name: string; src: string | null };

export type LayoutPreset = {
  id: "strip" | "grid" | "single";
  name: string;
  /** Ukuran output final dalam px. */
  width: number;
  height: number;
  /** Area tempat foto disusun; sisa di luar area buat logo/teks di frame. */
  area: Rect;
  columns: number;
  gap: number;
  shots: { min: number; max: number; default: number };
  /** Frame overlay PNG transparan seukuran output, taruh di /public/frames/. */
  frames: FrameOption[];
  background: string;
};

const NO_FRAME: FrameOption = { id: "none", name: "Tanpa frame", src: null };

export const LAYOUTS: LayoutPreset[] = [
  {
    // 2x6 inci @300dpi
    id: "strip",
    name: "Strip",
    width: 600,
    height: 1800,
    area: { x: 40, y: 40, width: 520, height: 1512 },
    columns: 1,
    gap: 24,
    shots: { min: 1, max: 4, default: 4 },
    frames: [NO_FRAME, { id: "strip", name: "Momenta", src: "/frames/strip.png" }],
    background: "#ffffff",
  },
  {
    // 4R
    id: "grid",
    name: "Grid 2×2",
    width: 1200,
    height: 1800,
    area: { x: 40, y: 40, width: 1120, height: 1440 },
    columns: 2,
    gap: 40,
    shots: { min: 4, max: 4, default: 4 },
    frames: [NO_FRAME, { id: "grid", name: "Momenta", src: "/frames/grid.png" }],
    background: "#ffffff",
  },
  {
    id: "single",
    name: "Single",
    width: 1200,
    height: 1800,
    area: { x: 40, y: 40, width: 1120, height: 1500 },
    columns: 1,
    gap: 0,
    shots: { min: 1, max: 1, default: 1 },
    frames: [NO_FRAME, { id: "single", name: "Momenta", src: "/frames/single.png" }],
    background: "#ffffff",
  },
];

export function getLayout(id: LayoutPreset["id"]): LayoutPreset {
  return LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
}

/** Posisi tiap foto untuk jumlah foto tertentu. Foto di-center-crop ke rasio slot. */
export function getSlots(layout: LayoutPreset, count: number): Rect[] {
  const { area, columns, gap } = layout;
  const cols = Math.min(columns, count);
  const rows = Math.ceil(count / cols);
  const width = (area.width - gap * (cols - 1)) / cols;
  const height = (area.height - gap * (rows - 1)) / rows;
  return Array.from({ length: count }, (_, i) => ({
    x: area.x + (i % cols) * (width + gap),
    y: area.y + Math.floor(i / cols) * (height + gap),
    width,
    height,
  }));
}
