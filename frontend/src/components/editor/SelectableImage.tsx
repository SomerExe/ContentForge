import { useEffect, useRef, useState } from "react";
import type Konva from "konva";
import { Image as KonvaImage, Transformer } from "react-konva";
import type { ImageElement } from "../../types/editor";

type SelectableImageProps = {
  element: ImageElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (changes: Partial<ImageElement>) => void;
};

export function SelectableImage({
  element,
  isSelected,
  onSelect,
  onChange,
}: SelectableImageProps) {
  const imageNodeRef = useRef<Konva.Image | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.src = element.src;
    img.onload = () => setImage(img);
  }, [element.src]);

  useEffect(() => {
    if (isSelected && imageNodeRef.current && transformerRef.current) {
      transformerRef.current.nodes([imageNodeRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <KonvaImage
        ref={imageNodeRef}
        image={image ?? undefined}
        x={element.x}
        y={element.y}
        width={element.width}
        height={element.height}
        rotation={element.rotation}
        opacity={element.opacity}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(event) => {
          onChange({
            x: event.target.x(),
            y: event.target.y(),
          });
        }}
        onTransformEnd={() => {
          const node = imageNodeRef.current;

          if (!node) return;

          const scaleX = node.scaleX();
          const scaleY = node.scaleY();

          node.scaleX(1);
          node.scaleY(1);

          onChange({
            x: node.x(),
            y: node.y(),
            width: Math.max(30, node.width() * scaleX),
            height: Math.max(30, node.height() * scaleY),
            rotation: node.rotation(),
          });
        }}
      />

      {isSelected && (
        <Transformer
          ref={transformerRef}
          name="selection-transformer"
          rotateEnabled
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 30 || newBox.height < 30) {
              return oldBox;
            }

            return newBox;
          }}
        />
      )}
    </>
  );
}