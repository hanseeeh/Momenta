export const BOOTH = {
  countdownSeconds: 3,
  /** Jeda antar foto setelah shutter (ms). */
  shotIntervalMs: 1200,
  minShots: 1,
  maxShots: 4,
  gif: { maxWidth: 600, frameDelayMs: 500 },
  export: { pngPixelRatio: 1 }, // stage sudah di ukuran output, jadi 1 = resolusi penuh
  shutterSound: "/sounds/shutter.mp3",
} as const;
