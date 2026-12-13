/* eslint-disable @next/next/no-img-element */
import type { FrameDef } from "@/config/frames";
import type { Photo } from "@/lib/compose";

/**
 * Kotak dengan rasio tetap yang selalu muat (contain) di dalam parent-nya.
 * Parent harus punya ukuran (mis. flex-1 + min-h-0).
 */
export function FitBox({
  ratio,
  className = "",
  innerClassName = "",
  innerStyle,
  children,
}: {
  ratio: number;
  className?: string;
  innerClassName?: string;
  innerStyle?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex h-full w-full items-center justify-center ${className}`} style={{ containerType: "size" }}>
      <div
        className={innerClassName}
        style={{ width: `min(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: `${ratio}`, ...innerStyle }}
      >
        {children}
      </div>
    </div>
  );
}

/** Preview frame pakai DOM (bukan canvas): foto/placeholder di tiap slot, overlay di atas. */
export default function FramePreview({
  frame,
  photos = [],
  filterCss = "none",
  activeSlot,
  className = "",
}: {
  frame: FrameDef;
  photos?: (Photo | null)[];
  filterCss?: string;
  activeSlot?: number;
  className?: string;
}) {
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  return (
    <FitBox
      ratio={frame.width / frame.height}
      className={className}
      innerClassName="relative overflow-hidden rounded-xl shadow-md"
      innerStyle={{ background: frame.background }}
    >
      {frame.slots.map((s, i) => {
        const photo = photos[i];
        return (
          <div
            key={i}
            className={`absolute flex items-center justify-center overflow-hidden ${
              photo ? "" : "bg-accent-soft"
            }`}
            style={{
              left: pct(s.x, frame.width),
              top: pct(s.y, frame.height),
              width: pct(s.width, frame.width),
              height: pct(s.height, frame.height),
            }}
          >
            {photo ? (
              <img src={photo.url} alt="" className="h-full w-full object-cover" style={{ filter: filterCss }} />
            ) : (
              <span className="text-[min(2.5vw,1.5rem)] font-black text-accent/50">{i + 1}</span>
            )}
          </div>
        );
      })}
      {frame.src && <img src={frame.src} alt="" className="pointer-events-none absolute inset-0 h-full w-full" />}
      {activeSlot !== undefined && frame.slots[activeSlot] && (
        <div
          className="pointer-events-none absolute animate-pulse rounded-lg ring-4 ring-highlight"
          style={{
            left: pct(frame.slots[activeSlot].x, frame.width),
            top: pct(frame.slots[activeSlot].y, frame.height),
            width: pct(frame.slots[activeSlot].width, frame.width),
            height: pct(frame.slots[activeSlot].height, frame.height),
          }}
        />
      )}
    </FitBox>
  );
}
