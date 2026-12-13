export type FilterPreset = {
  id: string;
  name: string;
  /** CSS filter string: dipakai di <video> (preview) dan ctx.filter (hasil). */
  css: string;
};

export const FILTERS: FilterPreset[] = [
  { id: "normal", name: "Normal", css: "none" },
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
