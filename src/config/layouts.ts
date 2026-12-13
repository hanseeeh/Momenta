export type Slot = { x: number; y: number; width: number; height: number };

export type LayoutPreset = {
  id: "strip" | "grid" | "single";
  name: string;
  /** Ukuran output final dalam px. */
  width: number;
  height: number;
  /** Posisi tiap foto; jumlah slot = jumlah foto. Foto di-center-crop ke rasio slot. */
  slots: Slot[];
  /** Frame overlay PNG transparan seukuran output, taruh di /public/frames/. */
  frame?: string;
  background: string;
};

const PAD = 40;

// Strip 2x6 inci @300dpi: 600x1800, 4 foto ditumpuk, sisa bawah buat logo/teks.
const stripSlotW = 600 - PAD * 2;
const stripSlotH = 360;
const stripGap = 24;

// Grid 4R: 1200x1800, 2x2, sisa bawah buat logo/teks.
const gridSlotW = (1200 - PAD * 3) / 2;
const gridSlotH = 700;

export const LAYOUTS: LayoutPreset[] = [
  {
    id: "strip",
    name: "Strip 4 foto",
    width: 600,
    height: 1800,
    slots: Array.from({ length: 4 }, (_, i) => ({
      x: PAD,
      y: PAD + i * (stripSlotH + stripGap),
      width: stripSlotW,
      height: stripSlotH,
    })),
    frame: "/frames/strip.png",
    background: "#ffffff",
  },
  {
    id: "grid",
    name: "Grid 2×2",
    width: 1200,
    height: 1800,
    slots: [0, 1, 2, 3].map((i) => ({
      x: PAD + (i % 2) * (gridSlotW + PAD),
      y: PAD + Math.floor(i / 2) * (gridSlotH + PAD),
      width: gridSlotW,
      height: gridSlotH,
    })),
    frame: "/frames/grid.png",
    background: "#ffffff",
  },
  {
    id: "single",
    name: "Single",
    width: 1200,
    height: 1800,
    slots: [{ x: PAD, y: PAD, width: 1200 - PAD * 2, height: 1500 }],
    frame: "/frames/single.png",
    background: "#ffffff",
  },
];

export function getLayout(id: LayoutPreset["id"]): LayoutPreset {
  return LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
}
