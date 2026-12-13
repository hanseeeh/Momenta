"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type Konva from "konva";
import { Image as KImage, Layer, Stage, Transformer } from "react-konva";
import { loadImage } from "@/lib/compose";
import type { PlacedSticker } from "@/lib/stickers";
import { STICKER_DRAG_TYPE } from "./sticker-drag";

function StickerNode({
  sticker,
  selected,
  onSelect,
  onChange,
  transformerRef,
}: {
  sticker: PlacedSticker;
  selected: boolean;
  onSelect: () => void;
  onChange: (s: PlacedSticker) => void;
  transformerRef: RefObject<Konva.Transformer | null>;
}) {
  const ref = useRef<Konva.Image>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let alive = true;
    void loadImage(sticker.src).then((i) => alive && setImg(i));
    return () => {
      alive = false;
    };
  }, [sticker.src]);

  useEffect(() => {
    const tr = transformerRef.current;
    if (selected && tr && ref.current) {
      tr.nodes([ref.current]);
      tr.getLayer()?.batchDraw();
    }
  }, [selected, img, transformerRef]);

  if (!img) return null;

  return (
    <KImage
      ref={ref}
      image={img}
      x={sticker.x}
      y={sticker.y}
      width={sticker.width}
      height={sticker.height}
      offsetX={sticker.width / 2}
      offsetY={sticker.height / 2}
      rotation={sticker.rotation}
      scaleX={sticker.scaleX}
      scaleY={sticker.scaleY}
      draggable
      onMouseDown={onSelect}
      onTap={onSelect}
      onDragStart={onSelect}
      onDragEnd={(e) => onChange({ ...sticker, x: e.target.x(), y: e.target.y() })}
      onTransformEnd={() => {
        const n = ref.current!;
        onChange({
          ...sticker,
          x: n.x(),
          y: n.y(),
          rotation: n.rotation(),
          scaleX: n.scaleX(),
          scaleY: n.scaleY(),
        });
      }}
    />
  );
}

export default function StickerEditor({
  layout,
  base,
  scale,
  stickers,
  selectedKey,
  onSelect,
  onChange,
  onDropSticker,
  stageRef,
}: {
  /** Ukuran output penuh (px). */
  layout: { width: number; height: number };
  base: HTMLCanvasElement | null;
  /** Skala tampilan; koordinat stiker tetap dalam ukuran output penuh. */
  scale: number;
  stickers: PlacedSticker[];
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
  onChange: (s: PlacedSticker) => void;
  onDropSticker: (src: string, x: number, y: number) => void;
  stageRef: RefObject<Konva.Stage | null>;
}) {
  const transformerRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (!selectedKey) {
      transformerRef.current?.nodes([]);
      transformerRef.current?.getLayer()?.batchDraw();
    }
  }, [selectedKey]);

  return (
    <div
      className="overflow-hidden rounded-lg shadow-2xl"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes(STICKER_DRAG_TYPE)) e.preventDefault();
      }}
      onDrop={(e) => {
        const src = e.dataTransfer.getData(STICKER_DRAG_TYPE);
        if (!src) return;
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        onDropSticker(src, (e.clientX - rect.left) / scale, (e.clientY - rect.top) / scale);
      }}
    >
      <Stage
        ref={stageRef}
        width={layout.width * scale}
        height={layout.height * scale}
        scaleX={scale}
        scaleY={scale}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage() || e.target.name() === "base") onSelect(null);
        }}
        onTouchStart={(e) => {
          if (e.target === e.target.getStage() || e.target.name() === "base") onSelect(null);
        }}
      >
        <Layer>
          {base && <KImage name="base" image={base} width={layout.width} height={layout.height} />}
        </Layer>
        <Layer>
          {stickers.map((s) => (
            <StickerNode
              key={s.key}
              sticker={s}
              selected={s.key === selectedKey}
              onSelect={() => onSelect(s.key)}
              onChange={onChange}
              transformerRef={transformerRef}
            />
          ))}
          <Transformer
            ref={transformerRef}
            keepRatio
            rotateEnabled
            enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
            anchorSize={14}
            borderStroke="#fbbf24"
            anchorStroke="#fbbf24"
            anchorFill="#fff"
            boundBoxFunc={(oldBox, newBox) => (newBox.width < 30 || newBox.height < 30 ? oldBox : newBox)}
          />
        </Layer>
      </Stage>
    </div>
  );
}
