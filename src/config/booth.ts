export const BOOTH = {
  countdownOptions: [3, 5, 10],
  defaultCountdown: 3,
  /** Jeda setelah tiap shutter sebelum countdown foto berikutnya (ms). */
  shotIntervalMs: 900,
  gif: { maxWidth: 600, frameDelayMs: 500 },
  /** Kalau file tidak ada, dipakai bunyi shutter sintetis. */
  shutterSound: "/sounds/shutter.mp3",
} as const;
