"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";

export default function WelcomeScreen({ onStart }: { onStart: () => void }) {
  const startRef = useRef(onStart);
  useEffect(() => {
    startRef.current = onStart;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        startRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main
      className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 text-center text-white"
      style={{ containerType: "inline-size" }}
    >
      <div className="anim-fade-down flex flex-col items-center gap-3 text-3xl font-black tracking-tight text-white/90 drop-shadow">
        <img src={asset("/logo/momenta-mark.png")} alt="" className="anim-float h-24 w-auto" />
        Momenta
      </div>
      <div className="flex flex-col items-center gap-1">
        <h1
          className="anim-drop whitespace-nowrap font-black leading-[0.9] tracking-tight [text-shadow:0_6px_30px_rgba(0,0,0,0.35)]"
          style={{ fontSize: "min(12cqw, 24vh)" }}
        >
          WELCOME<span className="anim-wiggle text-highlight">!</span>
        </h1>
        <p className="anim-pop text-2xl font-semibold text-white/80 drop-shadow" style={{ animationDelay: "0.5s" }}>Capture your moment, together here!</p>
      </div>
      <div className="anim-pop" style={{ animationDelay: "0.75s" }}>
        <button
          className="anim-float rounded-2xl bg-white px-12 py-4 text-2xl font-bold text-accent shadow-xl transition hover:scale-105 hover:bg-accent-soft active:scale-95"
          onClick={onStart}
        >
          Get Started
        </button>
      </div>
    </main>
  );
}
