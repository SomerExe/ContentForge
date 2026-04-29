import { useEffect, useRef } from "react";
import type Konva from "konva";
import { Circle, Transformer } from "react-konva";
import type { CircleElement } from "../../types/editor";

type SelectableCircleProps = {
  element: CircleElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (changes: Partial<CircleElement>) => void;
};

export function SelectableCircle({
  element,
  isSelected,
  onSelect,
  onChange,
}: SelectableCircleProps) {
  const circleRef = useRef<Konva.Circle | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);

  useEffect(() => {
    if (isSelected && circleRef.current && transformerRef.current) {
      transformerRef.current.nodes([circleRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <Circle
        ref={circleRef}
        x={element.x}
        y={element.y}
        radius={element.radius}
        fill={element.fill}
        stroke={element.stroke}
        strokeWidth={element.strokeWidth}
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
          const node = circleRef.current;

          if (!node) return;

          const scaleX = node.scaleX();
          const scaleY = node.scaleY();
          const averageScale = (scaleX + scaleY) / 2;

          node.scaleX(1);
          node.scaleY(1);

          onChange({
            x: node.x(),
            y: node.y(),
            radius: Math.max(10, element.radius * averageScale),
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
            if (newBox.width < 20 || newBox.height < 20) {
              return oldBox;
            }

            return newBox;
          }}
        />
      )}
    </>
  );
}