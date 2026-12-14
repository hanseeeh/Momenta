import { asset } from "@/lib/asset";

export const BOOTH = {
  countdownSeconds: 5,
  gif: { maxWidth: 600, frameDelayMs: 500 },
  shutterSound: asset("/sounds/camera.mp3"),
} as const;
