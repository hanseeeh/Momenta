"use client";

import { useState } from "react";
import { DEFAULT_FILTER_ID } from "@/config/filters";
import { FRAMES, getFrame } from "@/config/frames";
import type { Photo } from "@/lib/compose";
import { shuffledOrder } from "@/lib/strips";
import FullscreenButton from "./FullscreenButton";
import StepHeader from "./StepHeader";
import WelcomeScreen from "./WelcomeScreen";
import FrameScreen from "./FrameScreen";
import CaptureScreen from "./CaptureScreen";
import FinishScreen from "./FinishScreen";
import { asset } from "@/lib/asset";

export type Settings = {
  frameId: string;
  filterId: string;
};

type Step = "welcome" | "frame" | "capture" | "finish";
const STEP_INDEX: Record<Exclude<Step, "welcome">, number> = { frame: 0, capture: 1, finish: 2 };

const DEFAULT_SETTINGS: Settings = {
  frameId: FRAMES[0].id,
  filterId: DEFAULT_FILTER_ID,
};

export default function Booth() {
  const [step, setStep] = useState<Step>("welcome");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [photos, setPhotos] = useState<(Photo | null)[]>([]);
  const [order, setOrder] = useState<number[]>([]);

  const frame = getFrame(settings.frameId);
  const setFilter = (filterId: string) => setSettings((s) => ({ ...s, filterId }));

  const reset = () => {
    setStep("welcome");
    setPhotos([]);
    setSettings((s) => ({ ...s, filterId: DEFAULT_FILTER_ID }));
  };

  return (
    <div className="relative flex h-dvh w-full flex-col gap-4 overflow-hidden p-5">
      {step === "welcome" ? (
        <FullscreenButton className="absolute right-5 top-5 z-10" />
      ) : (
        <header className="anim-fade-down flex shrink-0 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white drop-shadow">
            <img src={asset("/logo/momenta-mark.png")} alt="" className="h-8 w-auto" />
            Momenta
          </div>
          <StepHeader current={STEP_INDEX[step]} />
          <div className="flex gap-2">
            <FullscreenButton />
            <button
              className="h-11 border border-white/40 px-5 text-sm font-semibold uppercase tracking-widest text-white transition hover:border-white hover:bg-white hover:text-accent active:scale-95"
              onClick={reset}
              title="Batalkan sesi dan kembali ke awal"
            >
              Batal
            </button>
          </div>
        </header>
      )}

      {step === "welcome" && <WelcomeScreen onStart={() => setStep("frame")} />}

      {step === "frame" && (
        <FrameScreen
          settings={settings}
          onChange={setSettings}
          onNext={() => {
            setPhotos(Array(frame.slots.length).fill(null));
            setOrder(shuffledOrder(frame.slots.length));
            setStep("capture");
          }}
        />
      )}

      {step === "capture" && (
        <CaptureScreen
          frame={frame}
          photos={photos}
          order={order}
          onAccept={(index, photo) => setPhotos((prev) => prev.map((p, i) => (i === index ? photo : p)))}
          onDone={() => setStep("finish")}
          onBack={() => {
            setPhotos([]);
            setStep("frame");
          }}
        />
      )}

      {step === "finish" && (
        <FinishScreen
          frame={frame}
          settings={settings}
          photos={photos.filter((p): p is Photo => p !== null)}
          order={order}
          onFilterChange={setFilter}
          onDone={reset}
        />
      )}
    </div>
  );
}
