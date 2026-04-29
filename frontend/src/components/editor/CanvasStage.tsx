import type { RefObject } from "react";
import type Konva from "konva";
import { Layer, Line, Rect, Stage } from "react-konva";
import { gridSize } from "../../data/canvasPresets";
import type { CanvasElement, CanvasPreset } from "../../types/editor";
import { SelectableCircle } from "./SelectableCircle";
import { SelectableImage } from "./SelectableImage";
import { SelectableLine } from "./SelectableLine";
import { SelectableRect } from "./SelectableRect";
import { SelectableText } from "./SelectableText";

type CanvasStageProps = {
  stageRef: RefObject<Konva.Stage | null>;
  elements: CanvasElement[];
  selectedId: string | null;
  selectedPreset: CanvasPreset;
  canvasBackground: string;
  showGrid: boolean;
  setSelectedId: (id: string | null) => void;
  updateElement: (id: string, changes: Partial<CanvasElement>) => void;
};

export function CanvasStage({
  stageRef,
  elements,
  selectedId,
  selectedPreset,
  canvasBackground,
  showGrid,
  setSelectedId,
  updateElement,
}: CanvasStageProps) {
  function renderGrid() {
    if (!showGrid) return null;

    const lines = [];

    for (let x = 0; x <= selectedPreset.previewWidth; x += gridSize) {
      lines.push(
        <Line
          key={`v-${x}`}
          points={[x, 0, x, selectedPreset.previewHeight]}
          stroke="#e2e8f0"
          strokeWidth={0.5}
          listening={false}
        />
      );
    }

    for (let y = 0; y <= selectedPreset.previewHeight; y += gridSize) {
      lines.push(
        <Line
          key={`h-${y}`}
          points={[0, y, selectedPreset.previewWidth, y]}
          stroke="#e2e8f0"
          strokeWidth={0.5}
          listening={false}
        />
      );
    }

    return lines;
  }

  return (
    <div
      className="konva-frame"
      style={{
        width: selectedPreset.previewWidth,
        height: selectedPreset.previewHeight,
      }}
    >
      <Stage
        ref={stageRef}
        width={selectedPreset.previewWidth}
        height={selectedPreset.previewHeight}
        onMouseDown={(event) => {
          if (event.target === event.target.getStage()) {
            setSelectedId(null);
          }
        }}
      >
        <Layer>
          <Rect
            width={selectedPreset.previewWidth}
            height={selectedPreset.previewHeight}
            fill={canvasBackground}
            onClick={() => setSelectedId(null)}
            onTap={() => setSelectedId(null)}
          />

          {renderGrid()}

          {elements.map((element) => {
            if (element.type === "text") {
              return (
                <SelectableText
                  key={element.id}
                  element={element}
                  isSelected={selectedId === element.id}
                  onSelect={() => setSelectedId(element.id)}
                  onChange={(changes) => updateElement(element.id, changes)}
                />
              );
            }

            if (element.type === "rect") {
              return (
                <SelectableRect
                  key={element.id}
                  element={element}
                  isSelected={selectedId === element.id}
                  onSelect={() => setSelectedId(element.id)}
                  onChange={(changes) => updateElement(element.id, changes)}
                />
              );
            }

            if (element.type === "circle") {
              return (
                <SelectableCircle
                  key={element.id}
                  element={element}
                  isSelected={selectedId === element.id}
                  onSelect={() => setSelectedId(element.id)}
                  onChange={(changes) => updateElement(element.id, changes)}
                />
              );
            }

            if (element.type === "line") {
              return (
                <SelectableLine
                  key={element.id}
                  element={element}
                  isSelected={selectedId === element.id}
                  onSelect={() => setSelectedId(element.id)}
                  onChange={(changes) => updateElement(element.id, changes)}
                />
              );
            }

            return (
              <SelectableImage
                key={element.id}
                element={element}
                isSelected={selectedId === element.id}
                onSelect={() => setSelectedId(element.id)}
                onChange={(changes) => updateElement(element.id, changes)}
              />
            );
          })}
        </Layer>
      </Stage>
    </div>
  );
}