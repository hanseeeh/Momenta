export const BOOTH = {
  /** Hitung mundur sebelum tiap jepretan (detik). */
  countdownSeconds: 5,
  gif: { maxWidth: 600, frameDelayMs: 500 },
  /** Kalau file tidak ada, dipakai bunyi shutter sintetis. */
  shutterSound: "/sounds/shutter.mp3",
} as const;
