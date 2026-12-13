"use client";

import { useState } from "react";
import { BOOTH } from "@/config/booth";
import { DEFAULT_FILTER_ID } from "@/config/filters";
import { FRAMES, getFrame } from "@/config/frames";
import type { Photo } from "@/lib/compose";
import { toggleFullscreen } from "@/lib/browser";
import StepHeader from "./StepHeader";
import FrameScreen from "./FrameScreen";
import CaptureScreen from "./CaptureScreen";
import FinishScreen from "./FinishScreen";

export type Settings = {
  frameId: string;
  countdown: number;
  filterId: string;
};

type Step = "frame" | "capture" | "finish";
const STEP_INDEX: Record<Step, number> = { frame: 0, capture: 1, finish: 2 };

const DEFAULT_SETTINGS: Settings = {
  frameId: FRAMES[0].id,
  countdown: BOOTH.defaultCountdown,
  filterId: DEFAULT_FILTER_ID,
};

export default function Booth() {
  const [step, setStep] = useState<Step>("frame");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [photos, setPhotos] = useState<(Photo | null)[]>([]);

  const frame = getFrame(settings.frameId);
  const setFilter = (filterId: string) => setSettings((s) => ({ ...s, filterId }));

  const reset = () => {
    setStep("frame");
    setPhotos([]);
    setSettings((s) => ({ ...s, filterId: DEFAULT_FILTER_ID }));
  };

  return (
    <div className="flex h-dvh w-full flex-col gap-4 overflow-hidden p-5">
      <header className="flex shrink-0 items-center justify-between gap-4">
        <div className="text-2xl font-black tracking-tight text-accent">
          momenta<span className="text-foreground/40">.booth</span>
        </div>
        <StepHeader current={STEP_INDEX[step]} />
        <div className="flex gap-2">
          <button className="btn-ghost px-3" onClick={toggleFullscreen} title="Fullscreen">
            ⛶
          </button>
          {step !== "frame" && (
            <button className="btn-ghost" onClick={reset} title="Ulang dari awal">
              ↺ Ulang
            </button>
          )}
        </div>
      </header>

      {step === "frame" && (
        <FrameScreen
          settings={settings}
          onChange={setSettings}
          onNext={() => {
            setPhotos(Array(frame.slots.length).fill(null));
            setStep("capture");
          }}
        />
      )}

      {step === "capture" && (
        <CaptureScreen
          frame={frame}
          settings={settings}
          photos={photos}
          onFilterChange={setFilter}
          onAccept={(index, photo) => setPhotos((prev) => prev.map((p, i) => (i === index ? photo : p)))}
          onDone={() => setStep("finish")}
          onBack={reset}
        />
      )}

      {step === "finish" && (
        <FinishScreen
          frame={frame}
          settings={settings}
          photos={photos.filter((p): p is Photo => p !== null)}
          onFilterChange={setFilter}
          onDone={reset}
        />
      )}
    </div>
  );
}
