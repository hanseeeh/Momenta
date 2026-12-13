"use client";

import { useState } from "react";
import { BOOTH } from "@/config/booth";
import { DEFAULT_FILTER_ID } from "@/config/filters";
import { LAYOUTS, type LayoutPreset } from "@/config/layouts";
import type { Photo } from "@/lib/compose";
import { toggleFullscreen } from "@/lib/browser";
import HomeScreen from "./HomeScreen";
import CaptureScreen from "./CaptureScreen";
import ReviewScreen from "./ReviewScreen";
import EditScreen from "./EditScreen";

export type Settings = {
  layoutId: LayoutPreset["id"];
  shots: number;
  countdown: number;
  filterId: string;
};

type Step = "home" | "capture" | "review" | "edit";

const DEFAULT_SETTINGS: Settings = {
  layoutId: LAYOUTS[0].id,
  shots: LAYOUTS[0].shots.default,
  countdown: BOOTH.defaultCountdown,
  filterId: DEFAULT_FILTER_ID,
};

export default function Booth() {
  const [step, setStep] = useState<Step>("home");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [photos, setPhotos] = useState<(Photo | null)[]>([]);
  const [targets, setTargets] = useState<number[]>([]);

  const reset = () => {
    setStep("home");
    setPhotos([]);
    setTargets([]);
    setSettings((s) => ({ ...s, filterId: DEFAULT_FILTER_ID }));
  };

  const startCapture = (indices: number[]) => {
    setTargets(indices);
    setStep("capture");
  };

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden">
      <div className="absolute right-4 top-4 z-30 flex gap-2">
        <button className="btn-ghost" onClick={toggleFullscreen} title="Fullscreen (F)">
          ⛶
        </button>
        {step !== "home" && (
          <button className="btn-ghost" onClick={reset} title="Reset ke awal">
            ↺ Reset
          </button>
        )}
      </div>

      {step === "home" && (
        <HomeScreen
          settings={settings}
          onChange={setSettings}
          onStart={() => {
            setPhotos(Array(settings.shots).fill(null));
            startCapture(Array.from({ length: settings.shots }, (_, i) => i));
          }}
        />
      )}

      {step === "capture" && (
        <CaptureScreen
          settings={settings}
          targets={targets}
          total={settings.shots}
          onFilterChange={(filterId) => setSettings((s) => ({ ...s, filterId }))}
          onShot={(index, photo) =>
            setPhotos((prev) => prev.map((p, i) => (i === index ? photo : p)))
          }
          onDone={() => setStep("review")}
          onCancel={reset}
        />
      )}

      {step === "review" && (
        <ReviewScreen
          photos={photos}
          settings={settings}
          onRetake={(i) => startCapture([i])}
          onRetakeAll={() => startCapture(photos.map((_, i) => i))}
          onNext={() => setStep("edit")}
        />
      )}

      {step === "edit" && (
        <EditScreen
          photos={photos.filter((p): p is Photo => p !== null)}
          settings={settings}
          onFilterChange={(filterId) => setSettings((s) => ({ ...s, filterId }))}
          onBack={() => setStep("review")}
          onDone={reset}
        />
      )}
    </div>
  );
}
