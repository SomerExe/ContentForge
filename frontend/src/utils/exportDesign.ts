import type Konva from "konva";
import type { CanvasPreset } from "../types/editor";

export function hideTransformers(stage: Konva.Stage) {
  const transformers = stage.find(".selection-transformer");

  transformers.forEach((node) => {
    node.visible(false);
  });

  stage.batchDraw();

  return transformers;
}

export function showTransformers(stage: Konva.Stage, transformers: Konva.Node[]) {
  transformers.forEach((node) => {
    node.visible(true);
  });

  stage.batchDraw();
}

export function exportImage(
  stage: Konva.Stage | null,
  selectedPreset: CanvasPreset,
  type: "png" | "jpeg"
) {
  if (!stage) return;

  const transformers = hideTransformers(stage);

  const pixelRatio = selectedPreset.width / selectedPreset.previewWidth;

  const dataUrl = stage.toDataURL({
    pixelRatio,
    mimeType: type === "png" ? "image/png" : "image/jpeg",
    quality: type === "jpeg" ? 0.95 : undefined,
  });

  showTransformers(stage, transformers);

  const link = document.createElement("a");
  link.download =
    type === "png" ? "contentforge-design.png" : "contentforge-design.jpg";
  link.href = dataUrl;
  link.click();
}

export function exportPdf(
  stage: Konva.Stage | null,
  selectedPreset: CanvasPreset
) {
  if (!stage) return;

  const transformers = hideTransformers(stage);
  const pixelRatio = selectedPreset.width / selectedPreset.previewWidth;

  const dataUrl = stage.toDataURL({
    pixelRatio,
    mimeType: "image/png",
  });

  showTransformers(stage, transformers);

  const printWindow = window.open("", "_blank");

  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>ContentForge PDF Export</title>
        <style>
          body {
            margin: 0;
            padding: 24px;
            font-family: Arial, sans-serif;
            background: #f8fafc;
            text-align: center;
          }

          img {
            max-width: 100%;
            height: auto;
            box-shadow: 0 20px 60px rgba(0,0,0,0.2);
          }

          button {
            margin-bottom: 20px;
            padding: 12px 18px;
            border: 0;
            border-radius: 10px;
            background: #7c3aed;
            color: white;
            font-weight: 700;
            cursor: pointer;
          }

          @media print {
            button {
              display: none;
            }

            body {
              background: white;
            }

            img {
              box-shadow: none;
            }
          }
        </style>
      </head>
      <body>
        <button onclick="window.print()">Save as PDF / Print</button>
        <br />
        <img src="${dataUrl}" />
      </body>
    </html>
  `);

  printWindow.document.close();
}