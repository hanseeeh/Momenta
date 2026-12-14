import { asset } from "@/lib/asset";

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
  src: asset(`/frames/${id}.png`),
  width: 600,
  height: 1800,
  background: "#ffffff",
  dpi: 300,
  slots: slots.map(([x, y, width, height]) => ({ x, y, width, height })),
});

const classic = (id: string, name: string, background: string): FrameDef => ({
  id,
  name,
  src: null,
  width: 600,
  height: 1800,
  background,
  dpi: 300,
  slots: [0, 1, 2, 3].map((i) => ({ x: 40, y: 40 + i * 420, width: 520, height: 390 })),
});

export const FRAMES: FrameDef[] = [
  classic("classic-white", "Classic White", "#ffffff"),
  classic("classic-black", "Classic Black", "#111111"),
  classic("classic-pink", "Classic Pink", "#f7c6d4"),
  classic("classic-blue", "Classic Blue", "#bcd6f5"),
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
  strip("beautiful-memories", "Beautiful Memories", [
    [99, 158, 415, 382],
    [99, 703, 415, 382],
    [99, 1136, 415, 382],
  ]),
  strip("cute", "Cute", [
    [96, 60, 408, 387],
    [96, 489, 408, 386],
    [96, 917, 408, 386],
    [96, 1344, 408, 386],
  ]),
  strip("special-day", "Special Day", [
    [113, 110, 374, 374],
    [113, 559, 374, 373],
    [113, 1008, 374, 373],
  ]),
  strip("halloween", "Halloween", [
    [72, 503, 452, 365],
    [72, 919, 452, 365],
    [74, 1337, 452, 365],
  ]),
  strip("tiny-memories", "Tiny Memories", [
    [60, 159, 480, 479],
    [60, 660, 480, 480],
    [60, 1162, 480, 478],
  ]),
  strip("good-things", "Good Things", [
    [141, 203, 322, 443],
    [141, 720, 322, 443],
    [141, 1237, 322, 442],
  ]),
  strip("memories-stamp", "Memories Stamp", [
    [117, 276, 381, 239],
    [117, 698, 381, 239],
    [117, 1120, 381, 239],
  ]),
  strip("little-moments", "Little Moments", [
    [87, 247, 426, 345],
    [99, 655, 426, 346],
    [87, 1063, 426, 437],
  ]),
  strip("denim", "Denim", [
    [50, 75, 390, 282],
    [150, 480, 384, 281],
    [50, 883, 392, 282],
    [143, 1287, 391, 282],
  ]),
  strip("lets-go", "Let's Go", [
    [74, 236, 441, 344],
    [74, 624, 441, 344],
    [74, 1012, 441, 345],
  ]),
  strip("film-strip", "Film Strip", [
    [64, 103, 472, 339],
    [64, 498, 472, 339],
    [64, 893, 472, 339],
    [64, 1288, 472, 340],
  ]),
  strip("picnic", "Picnic", [
    [107, 106, 369, 412],
    [121, 657, 369, 413],
    [106, 1210, 377, 420],
  ]),
  strip("memory-airlines", "Memory Airlines", [
    [38, 193, 524, 378],
    [38, 585, 524, 378],
    [38, 977, 524, 378],
  ]),
  strip("first-class", "First Class", [
    [75, 285, 452, 344],
    [74, 749, 452, 344],
  ]),
  strip("cinema", "Cinema", [
    [61, 339, 479, 278],
    [61, 719, 479, 279],
    [61, 1099, 479, 279],
  ]),
];

export function getFrame(id: string): FrameDef {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
}
