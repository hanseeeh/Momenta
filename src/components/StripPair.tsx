import type { FrameDef } from "@/config/frames";
import type { Photo } from "@/lib/compose";
import FramePreview, { FitBox } from "./FramePreview";

const GAP = 0.1;

export default function StripPair({
  frame,
  photos,
  order,
  filterCss,
}: {
  frame: FrameDef;
  photos: (Photo | null)[];
  order: number[];
  filterCss?: string;
}) {
  return (
    <FitBox ratio={(frame.width * (2 + GAP)) / frame.height}>
      <div className="grid h-full grid-cols-2" style={{ columnGap: `${(GAP / (2 + GAP)) * 100}%` }}>
        <FramePreview className="anim-strip-left" frame={frame} photos={photos} filterCss={filterCss} />
        <FramePreview
          className="anim-strip-right"
          frame={frame}
          photos={order.map((i) => photos[i] ?? null)}
          filterCss={filterCss}
        />
      </div>
    </FitBox>
  );
}
