import type { FrameDef } from "@/config/frames";
import type { Photo } from "@/lib/compose";
import FramePreview, { FitBox } from "./FramePreview";

/** Jarak antar dua strip, relatif ke lebar satu strip. */
const GAP = 0.1;

/** Dua strip berdampingan: kiri sesuai urutan foto, kanan pakai `order` (urutan acak). */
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
        <FramePreview frame={frame} photos={photos} filterCss={filterCss} />
        <FramePreview frame={frame} photos={order.map((i) => photos[i] ?? null)} filterCss={filterCss} />
      </div>
    </FitBox>
  );
}
