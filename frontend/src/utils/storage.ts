import type { CanvasElement, DesignSnapshot } from "../types/editor";

export const localStorageKey = "contentforge-current-design";

export function cloneElements(elements: CanvasElement[]): CanvasElement[] {
  return JSON.parse(JSON.stringify(elements)) as CanvasElement[];
}

export function saveSnapshot(snapshot: DesignSnapshot) {
  localStorage.setItem(localStorageKey, JSON.stringify(snapshot));
}

export function loadSnapshot(): DesignSnapshot | null {
  const savedDesign = localStorage.getItem(localStorageKey);

  if (!savedDesign) return null;

  try {
    return JSON.parse(savedDesign) as DesignSnapshot;
  } catch {
    localStorage.removeItem(localStorageKey);
    return null;
  }
}