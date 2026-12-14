export type FilterPreset = {
  id: string;
  name: string;
  css: string;
};

export const FILTERS: FilterPreset[] = [
  { id: "normal", name: "Normal", css: "none" },
  { id: "film", name: "Film", css: "sepia(0.2) saturate(1.25) contrast(1.08) brightness(1.04)" },
  { id: "fuji", name: "Fuji", css: "hue-rotate(-8deg) saturate(1.15) contrast(1.06) brightness(1.02)" },
  { id: "flash", name: "Flash", css: "brightness(1.18) contrast(1.25) saturate(1.2)" },
  { id: "y2k", name: "Y2K", css: "saturate(1.5) contrast(1.15) hue-rotate(-12deg) brightness(1.08)" },
  { id: "golden", name: "Golden", css: "sepia(0.35) saturate(1.5) hue-rotate(-12deg) brightness(1.06)" },
  { id: "dreamy", name: "Dreamy", css: "brightness(1.12) contrast(0.88) saturate(0.95)" },
  { id: "pastel", name: "Pastel", css: "brightness(1.14) saturate(0.7) contrast(0.86)" },
  { id: "moody", name: "Moody", css: "brightness(0.9) contrast(1.25) saturate(0.75)" },
  { id: "faded", name: "Faded", css: "contrast(0.8) brightness(1.1) saturate(0.8) sepia(0.12)" },
  { id: "noir", name: "Noir", css: "grayscale(1) contrast(1.5) brightness(0.92)" },
  { id: "bw", name: "B&W", css: "grayscale(1) contrast(1.1)" },
  { id: "sepia", name: "Sepia", css: "sepia(0.85) contrast(1.05)" },
  { id: "vintage", name: "Vintage", css: "sepia(0.4) contrast(1.1) saturate(1.2)" },
  { id: "warm", name: "Warm", css: "sepia(0.25) saturate(1.3) hue-rotate(-10deg) brightness(1.05)" },
  { id: "cool", name: "Cool", css: "saturate(1.1) hue-rotate(15deg) brightness(1.03)" },
  { id: "vivid", name: "Vivid", css: "saturate(1.6) contrast(1.15)" },
];

export const DEFAULT_FILTER_ID = "normal";

export function getFilter(id: string): FilterPreset {
  return FILTERS.find((f) => f.id === id) ?? FILTERS[0];
}
