import { useEffect, useRef } from "react";
import type Konva from "konva";
import { Line, Transformer } from "react-konva";
import type { LineElement } from "../../types/editor";

type SelectableLineProps = {
  element: LineElement;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (changes: Partial<LineElement>) => void;
};

export function SelectableLine({
  element,
  isSelected,
  onSelect,
  onChange,
}: SelectableLineProps) {
  const lineRef = useRef<Konva.Line | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);

  useEffect(() => {
    if (isSelected && lineRef.current && transformerRef.current) {
      transformerRef.current.nodes([lineRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <Line
        ref={lineRef}
        x={element.x}
        y={element.y}
        points={[0, 0, element.length, 0]}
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
          const node = lineRef.current;

          if (!node) return;

          const scaleX = node.scaleX();

          node.scaleX(1);
          node.scaleY(1);

          onChange({
            x: node.x(),
            y: node.y(),
            length: Math.max(20, element.length * scaleX),
            rotation: node.rotation(),
          });
        }}
      />

      {isSelected && (
        <Transformer
          ref={transformerRef}
          name="selection-transformer"
          rotateEnabled
          enabledAnchors={["middle-left", "middle-right"]}
        />
      )}
    </>
  );
}