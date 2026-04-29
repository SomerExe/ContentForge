export type CanvasPreset = {
  name: string;
  width: number;
  height: number;
  previewWidth: number;
  previewHeight: number;
};

export type BaseElement = {
  id: string;
  x: number;
  y: number;
  rotation: number;
  opacity: number;
};

export type TextElement = BaseElement & {
  type: "text";
  width: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  fontStyle: string;
  textDecoration: string;
  align: "left" | "center" | "right";
  fill: string;
  lineHeight: number;
  letterSpacing: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
};

export type RectElement = BaseElement & {
  type: "rect";
  width: number;
  height: number;
  fill: string;
  cornerRadius: number;
  stroke: string;
  strokeWidth: number;
};

export type CircleElement = BaseElement & {
  type: "circle";
  radius: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
};

export type LineElement = BaseElement & {
  type: "line";
  length: number;
  stroke: string;
  strokeWidth: number;
};

export type ImageElement = BaseElement & {
  type: "image";
  width: number;
  height: number;
  src: string;
  name: string;
};

export type CanvasElement =
  | TextElement
  | RectElement
  | CircleElement
  | LineElement
  | ImageElement;

export type DesignSnapshot = {
  elements: CanvasElement[];
  canvasBackground: string;
  selectedPresetName: string;
  showGrid: boolean;
  snapToGrid: boolean;
};

export type Template = {
  name: string;
  description: string;
  background: string;
  create: (preset: CanvasPreset) => CanvasElement[];
};