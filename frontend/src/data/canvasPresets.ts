import type { CanvasPreset } from "../types/editor";

export const canvasPresets: CanvasPreset[] = [
  {
    name: "Instagram Post",
    width: 1080,
    height: 1080,
    previewWidth: 540,
    previewHeight: 540,
  },
  {
    name: "Instagram Story",
    width: 1080,
    height: 1920,
    previewWidth: 360,
    previewHeight: 640,
  },
  {
    name: "YouTube Thumbnail",
    width: 1280,
    height: 720,
    previewWidth: 640,
    previewHeight: 360,
  },
  {
    name: "Banner",
    width: 1200,
    height: 400,
    previewWidth: 720,
    previewHeight: 240,
  },
];

export const fontFamilies = [
  "Arial",
  "Georgia",
  "Times New Roman",
  "Verdana",
  "Impact",
  "Trebuchet MS",
  "Courier New",
];

export const gridSize = 20;