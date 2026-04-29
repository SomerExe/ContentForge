import type {
  CircleElement,
  LineElement,
  RectElement,
  TextElement,
} from "../types/editor";

export function createText(
  overrides: Partial<TextElement> & Pick<TextElement, "text">
): TextElement {
  return {
    id: crypto.randomUUID(),
    type: "text",
    x: 120,
    y: 120,
    width: 320,
    fontSize: 36,
    fontFamily: "Arial",
    fontStyle: "normal",
    textDecoration: "",
    align: "left",
    fill: "#111827",
    lineHeight: 1.2,
    letterSpacing: 0,
    shadowColor: "#000000",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    rotation: 0,
    opacity: 1,
    ...overrides,
  };
}

export function createRect(overrides: Partial<RectElement> = {}): RectElement {
  return {
    id: crypto.randomUUID(),
    type: "rect",
    x: 160,
    y: 180,
    width: 180,
    height: 110,
    fill: "#7c3aed",
    cornerRadius: 0,
    stroke: "#000000",
    strokeWidth: 0,
    rotation: 0,
    opacity: 1,
    ...overrides,
  };
}

export function createCircle(
  overrides: Partial<CircleElement> = {}
): CircleElement {
  return {
    id: crypto.randomUUID(),
    type: "circle",
    x: 250,
    y: 250,
    radius: 70,
    fill: "#06b6d4",
    stroke: "#000000",
    strokeWidth: 0,
    rotation: 0,
    opacity: 1,
    ...overrides,
  };
}

export function createLine(overrides: Partial<LineElement> = {}): LineElement {
  return {
    id: crypto.randomUUID(),
    type: "line",
    x: 120,
    y: 120,
    length: 240,
    stroke: "#111827",
    strokeWidth: 6,
    rotation: 0,
    opacity: 1,
    ...overrides,
  };
}