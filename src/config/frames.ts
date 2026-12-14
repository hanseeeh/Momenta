export type Rect = { x: number; y: number; width: number; height: number };

export type FrameDef = {
  id: string;
  name: string;
  src: string | null;
  width: number;
  height: number;
  background: string;
  dpi: number;
  slots: Rect[];
};

const strip = (id: string, name: string, slots: [number, number, number, number][]): FrameDef => ({
  id,
  name,
  src: `/frames/${id}.png`,
  width: 600,
  height: 1800,
  background: "#ffffff",
  dpi: 300,
  slots: slots.map(([x, y, width, height]) => ({ x, y, width, height })),
});

export const FRAMES: FrameDef[] = [
  strip("boarding-pass", "Boarding Pass", [
    [67, 331, 466, 329],
    [67, 717, 466, 329],
    [67, 1087, 466, 330],
  ]),
  strip("receipt", "Receipt", [
    [64, 361, 472, 356],
    [64, 761, 472, 356],
    [64, 1161, 472, 355],
  ]),
  strip("retro-camera", "Retro Camera", [
    [70, 207, 322, 239],
    [71, 605, 326, 243],
    [64, 999, 333, 254],
    [66, 1398, 328, 249],
  ]),
  strip("snap-news", "Snap News", [
    [42, 496, 516, 369],
    [42, 886, 516, 369],
    [42, 1275, 516, 370],
  ]),
  strip("turning-19", "Turning 19", [
    [116, 396, 368, 473],
    [116, 931, 368, 473],
  ]),
];

export function getFrame(id: string): FrameDef {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
}
