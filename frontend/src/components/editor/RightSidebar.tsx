import { canvasPresets, fontFamilies } from "../../data/canvasPresets";
import type {
  CanvasElement,
  CanvasPreset,
} from "../../types/editor";

type RightSidebarProps = {
  selectedElement: CanvasElement | undefined;
  selectedPreset: CanvasPreset;
  canvasBackground: string;
  showGrid: boolean;
  snapToGrid: boolean;
  changeCanvasPreset: (presetName: string) => void;
  changeCanvasBackground: (color: string) => void;
  setShowGridWithHistory: (value: boolean) => void;
  setSnapToGridWithHistory: (value: boolean) => void;
  clearCanvas: () => void;
  duplicateSelectedElement: () => void;
  bringSelectedForward: () => void;
  sendSelectedBackward: () => void;
  alignSelected: (alignment: string) => void;
  updateSelectedElement: (key: string, value: string | number) => void;
  deleteSelectedElement: () => void;
};

export function RightSidebar({
  selectedElement,
  selectedPreset,
  canvasBackground,
  showGrid,
  snapToGrid,
  changeCanvasPreset,
  changeCanvasBackground,
  setShowGridWithHistory,
  setSnapToGridWithHistory,
  clearCanvas,
  duplicateSelectedElement,
  bringSelectedForward,
  sendSelectedBackward,
  alignSelected,
  updateSelectedElement,
  deleteSelectedElement,
}: RightSidebarProps) {
  return (
    <aside className="right-sidebar">
      <h3>Properties</h3>

      <div className="canvas-settings">
        <p className="section-title">Canvas</p>

        <label>
          Size
          <select
            value={selectedPreset.name}
            onChange={(event) => changeCanvasPreset(event.target.value)}
          >
            {canvasPresets.map((preset) => (
              <option key={preset.name} value={preset.name}>
                {preset.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Background
          <input
            type="color"
            value={canvasBackground}
            onChange={(event) => changeCanvasBackground(event.target.value)}
          />
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={showGrid}
            onChange={(event) => setShowGridWithHistory(event.target.checked)}
          />
          Show grid
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={snapToGrid}
            onChange={(event) => setSnapToGridWithHistory(event.target.checked)}
          />
          Snap to grid
        </label>

        <button className="danger-button" onClick={clearCanvas}>
          Clear Canvas
        </button>
      </div>

      {selectedElement ? (
        <>
          <div className="property-actions">
            <button onClick={duplicateSelectedElement}>Duplicate</button>
            <button onClick={bringSelectedForward}>Bring Forward</button>
            <button onClick={sendSelectedBackward}>Send Backward</button>
          </div>

          <div className="align-grid">
            <button onClick={() => alignSelected("left")}>Left</button>
            <button onClick={() => alignSelected("center")}>Center</button>
            <button onClick={() => alignSelected("right")}>Right</button>
            <button onClick={() => alignSelected("top")}>Top</button>
            <button onClick={() => alignSelected("middle")}>Middle</button>
            <button onClick={() => alignSelected("bottom")}>Bottom</button>
          </div>

          <label>
            Type
            <input value={selectedElement.type} readOnly />
          </label>

          <label>
            Position X
            <input
              type="number"
              value={Math.round(selectedElement.x)}
              onChange={(event) =>
                updateSelectedElement("x", Number(event.target.value))
              }
            />
          </label>

          <label>
            Position Y
            <input
              type="number"
              value={Math.round(selectedElement.y)}
              onChange={(event) =>
                updateSelectedElement("y", Number(event.target.value))
              }
            />
          </label>

          <label>
            Rotation
            <input
              type="number"
              value={Math.round(selectedElement.rotation)}
              onChange={(event) =>
                updateSelectedElement("rotation", Number(event.target.value))
              }
            />
          </label>

          <label>
            Opacity
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={selectedElement.opacity}
              onChange={(event) =>
                updateSelectedElement("opacity", Number(event.target.value))
              }
            />
            <span className="range-value">
              {Math.round(selectedElement.opacity * 100)}%
            </span>
          </label>

          {(selectedElement.type === "text" ||
            selectedElement.type === "rect" ||
            selectedElement.type === "circle") && (
            <label>
              Fill Color
              <input
                type="color"
                value={selectedElement.fill}
                onChange={(event) =>
                  updateSelectedElement("fill", event.target.value)
                }
              />
            </label>
          )}

          {(selectedElement.type === "rect" ||
            selectedElement.type === "circle" ||
            selectedElement.type === "line") && (
            <>
              <label>
                Border / Stroke Color
                <input
                  type="color"
                  value={selectedElement.stroke}
                  onChange={(event) =>
                    updateSelectedElement("stroke", event.target.value)
                  }
                />
              </label>

              <label>
                Border / Stroke Width
                <input
                  type="number"
                  value={selectedElement.strokeWidth}
                  onChange={(event) =>
                    updateSelectedElement(
                      "strokeWidth",
                      Number(event.target.value)
                    )
                  }
                />
              </label>
            </>
          )}

          {selectedElement.type === "text" && (
            <>
              <label>
                Text
                <textarea
                  value={selectedElement.text}
                  onChange={(event) =>
                    updateSelectedElement("text", event.target.value)
                  }
                />
              </label>

              <label>
                Font Family
                <select
                  value={selectedElement.fontFamily}
                  onChange={(event) =>
                    updateSelectedElement("fontFamily", event.target.value)
                  }
                >
                  {fontFamilies.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </label>

              <div className="text-style-row">
                <button
                  className={
                    selectedElement.fontStyle.includes("bold")
                      ? "active-small-button"
                      : ""
                  }
                  onClick={() =>
                    updateSelectedElement(
                      "fontStyle",
                      selectedElement.fontStyle.includes("bold")
                        ? selectedElement.fontStyle.replace("bold", "").trim() ||
                            "normal"
                        : `${selectedElement.fontStyle} bold`.replace(
                            "normal",
                            ""
                          )
                    )
                  }
                >
                  B
                </button>

                <button
                  className={
                    selectedElement.fontStyle.includes("italic")
                      ? "active-small-button"
                      : ""
                  }
                  onClick={() =>
                    updateSelectedElement(
                      "fontStyle",
                      selectedElement.fontStyle.includes("italic")
                        ? selectedElement.fontStyle
                            .replace("italic", "")
                            .trim() || "normal"
                        : `${selectedElement.fontStyle} italic`.replace(
                            "normal",
                            ""
                          )
                    )
                  }
                >
                  I
                </button>

                <button
                  className={
                    selectedElement.textDecoration === "underline"
                      ? "active-small-button"
                      : ""
                  }
                  onClick={() =>
                    updateSelectedElement(
                      "textDecoration",
                      selectedElement.textDecoration === "underline"
                        ? ""
                        : "underline"
                    )
                  }
                >
                  U
                </button>
              </div>

              <label>
                Text Align
                <select
                  value={selectedElement.align}
                  onChange={(event) =>
                    updateSelectedElement("align", event.target.value)
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </label>

              <label>
                Text Box Width
                <input
                  type="number"
                  value={Math.round(selectedElement.width)}
                  onChange={(event) =>
                    updateSelectedElement("width", Number(event.target.value))
                  }
                />
              </label>

              <label>
                Font Size
                <input
                  type="number"
                  value={selectedElement.fontSize}
                  onChange={(event) =>
                    updateSelectedElement("fontSize", Number(event.target.value))
                  }
                />
              </label>

              <label>
                Line Height
                <input
                  type="number"
                  step="0.1"
                  value={selectedElement.lineHeight}
                  onChange={(event) =>
                    updateSelectedElement(
                      "lineHeight",
                      Number(event.target.value)
                    )
                  }
                />
              </label>

              <label>
                Letter Spacing
                <input
                  type="number"
                  value={selectedElement.letterSpacing}
                  onChange={(event) =>
                    updateSelectedElement(
                      "letterSpacing",
                      Number(event.target.value)
                    )
                  }
                />
              </label>

              <label>
                Shadow Color
                <input
                  type="color"
                  value={selectedElement.shadowColor}
                  onChange={(event) =>
                    updateSelectedElement("shadowColor", event.target.value)
                  }
                />
              </label>

              <label>
                Shadow Blur
                <input
                  type="number"
                  value={selectedElement.shadowBlur}
                  onChange={(event) =>
                    updateSelectedElement(
                      "shadowBlur",
                      Number(event.target.value)
                    )
                  }
                />
              </label>

              <label>
                Shadow Offset X
                <input
                  type="number"
                  value={selectedElement.shadowOffsetX}
                  onChange={(event) =>
                    updateSelectedElement(
                      "shadowOffsetX",
                      Number(event.target.value)
                    )
                  }
                />
              </label>

              <label>
                Shadow Offset Y
                <input
                  type="number"
                  value={selectedElement.shadowOffsetY}
                  onChange={(event) =>
                    updateSelectedElement(
                      "shadowOffsetY",
                      Number(event.target.value)
                    )
                  }
                />
              </label>
            </>
          )}

          {selectedElement.type === "rect" && (
            <>
              <label>
                Width
                <input
                  type="number"
                  value={Math.round(selectedElement.width)}
                  onChange={(event) =>
                    updateSelectedElement("width", Number(event.target.value))
                  }
                />
              </label>

              <label>
                Height
                <input
                  type="number"
                  value={Math.round(selectedElement.height)}
                  onChange={(event) =>
                    updateSelectedElement("height", Number(event.target.value))
                  }
                />
              </label>

              <label>
                Corner Radius
                <input
                  type="number"
                  value={selectedElement.cornerRadius}
                  onChange={(event) =>
                    updateSelectedElement(
                      "cornerRadius",
                      Number(event.target.value)
                    )
                  }
                />
              </label>
            </>
          )}

          {selectedElement.type === "circle" && (
            <label>
              Radius
              <input
                type="number"
                value={Math.round(selectedElement.radius)}
                onChange={(event) =>
                  updateSelectedElement("radius", Number(event.target.value))
                }
              />
            </label>
          )}

          {selectedElement.type === "line" && (
            <label>
              Length
              <input
                type="number"
                value={Math.round(selectedElement.length)}
                onChange={(event) =>
                  updateSelectedElement("length", Number(event.target.value))
                }
              />
            </label>
          )}

          {selectedElement.type === "image" && (
            <>
              <label>
                Image Name
                <input value={selectedElement.name} readOnly />
              </label>

              <label>
                Width
                <input
                  type="number"
                  value={Math.round(selectedElement.width)}
                  onChange={(event) =>
                    updateSelectedElement("width", Number(event.target.value))
                  }
                />
              </label>

              <label>
                Height
                <input
                  type="number"
                  value={Math.round(selectedElement.height)}
                  onChange={(event) =>
                    updateSelectedElement("height", Number(event.target.value))
                  }
                />
              </label>
            </>
          )}

          <button className="danger-button" onClick={deleteSelectedElement}>
            Delete Element
          </button>

          <p className="shortcut-hint">
            Shortcuts: Ctrl+Z undo, Ctrl+Y redo, Ctrl+D duplicate, Delete
            remove.
          </p>
        </>
      ) : (
        <p className="empty-state">Select an element on the canvas.</p>
      )}
    </aside>
  );
}