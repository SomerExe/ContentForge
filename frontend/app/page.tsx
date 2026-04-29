"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type Konva from "konva";
import { canvasPresets, gridSize } from "../src/data/canvasPresets";
import { templates } from "../src/data/templates";
import { AuthScreen } from "../src/components/editor/AuthScreen";
import { CanvasStage } from "../src/components/editor/CanvasStage";
import { LeftSidebar } from "../src/components/editor/LeftSidebar";
import { RightSidebar } from "../src/components/editor/RightSidebar";
import { Topbar } from "../src/components/editor/Topbar";
import type {
  CanvasElement,
  CanvasPreset,
  DesignSnapshot,
  ImageElement,
  Template,
} from "../src/types/editor";
import type { AuthUser } from "../src/utils/authApi";
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
} from "../src/utils/authApi";
import {
  createCircle,
  createLine,
  createRect,
  createText,
} from "../src/utils/elementFactory";
import { exportImage, exportPdf } from "../src/utils/exportDesign";
import { cloneElements, loadSnapshot, saveSnapshot } from "../src/utils/storage";
import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  parseProjectSnapshot,
  type ProjectListItem,
  updateProject,
} from "../src/utils/projectApi";
import { generateCaption, generateTemplate } from "../src/utils/aiApi";

function getElementBounds(element: CanvasElement) {
  if (element.type === "text") {
    return {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.fontSize * 1.4,
    };
  }

  if (element.type === "rect" || element.type === "image") {
    return {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
    };
  }

  if (element.type === "circle") {
    return {
      x: element.x - element.radius,
      y: element.y - element.radius,
      width: element.radius * 2,
      height: element.radius * 2,
    };
  }

  return {
    x: element.x,
    y: element.y - element.strokeWidth / 2,
    width: element.length,
    height: element.strokeWidth,
  };
}

export default function Home() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [selectedPreset, setSelectedPreset] = useState<CanvasPreset>(
    canvasPresets[0]
  );

  const [canvasBackground, setCanvasBackground] = useState("#ffffff");
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(false);

  const [past, setPast] = useState<DesignSnapshot[]>([]);
  const [future, setFuture] = useState<DesignSnapshot[]>([]);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");

  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("Untitled Design");
  const [saveStatus, setSaveStatus] = useState("Local autosave active");
  const [projects, setProjects] = useState<ProjectListItem[]>([]);

  const selectedElement = elements.find((element) => element.id === selectedId);

  function handleAuthSuccess(auth: { token: string; user: AuthUser }) {
    saveAuthSession(auth);
    setToken(auth.token);
    setUser(auth.user);
    setSaveStatus(`Logged in as ${auth.user.name}`);
  }

  function logout() {
    clearAuthSession();
    setToken(null);
    setUser(null);
    setProjects([]);
    setCurrentProjectId(null);
    setProjectName("Untitled Design");
    setSaveStatus("Logged out.");
  }

  function getSnapshot(): DesignSnapshot {
    return {
      elements: cloneElements(elements),
      canvasBackground,
      selectedPresetName: selectedPreset.name,
      showGrid,
      snapToGrid,
    };
  }

  function restoreSnapshot(snapshot: DesignSnapshot) {
    setElements(cloneElements(snapshot.elements ?? []));
    setCanvasBackground(snapshot.canvasBackground ?? "#ffffff");
    setShowGrid(snapshot.showGrid ?? true);
    setSnapToGrid(snapshot.snapToGrid ?? false);

    const preset =
      canvasPresets.find((item) => item.name === snapshot.selectedPresetName) ??
      canvasPresets[0];

    setSelectedPreset(preset);
    setSelectedId(null);
  }

  function commitHistory() {
    setPast((prev) => [...prev, getSnapshot()].slice(-50));
    setFuture([]);
  }

  function applySnap(value: number) {
    if (!snapToGrid) return value;

    return Math.round(value / gridSize) * gridSize;
  }

  function newBlankDesign() {
    commitHistory();
    setElements([]);
    setSelectedId(null);
    setCurrentProjectId(null);
    setProjectName("Untitled Design");
    setCanvasBackground("#ffffff");
    setSelectedPreset(canvasPresets[0]);
    setShowGrid(true);
    setSnapToGrid(false);
    setSaveStatus("New blank design created. Not saved yet.");
  }

  function addText() {
    commitHistory();

    const newText = createText({
      x: 120,
      y: 120,
      text: "New Text",
    });

    setElements((prev) => [...prev, newText]);
    setSelectedId(newText.id);
  }

  function addShape() {
    commitHistory();

    const newShape = createRect();

    setElements((prev) => [...prev, newShape]);
    setSelectedId(newShape.id);
  }

  function addCircle() {
    commitHistory();

    const newCircle = createCircle();

    setElements((prev) => [...prev, newCircle]);
    setSelectedId(newCircle.id);
  }

  function addLine() {
    commitHistory();

    const newLine = createLine();

    setElements((prev) => [...prev, newLine]);
    setSelectedId(newLine.id);
  }

  function openImagePicker() {
    fileInputRef.current?.click();
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") return;

      commitHistory();

      const newImage: ImageElement = {
        id: crypto.randomUUID(),
        type: "image",
        x: 90,
        y: 90,
        width: 260,
        height: 180,
        src: result,
        name: file.name,
        rotation: 0,
        opacity: 1,
      };

      setElements((prev) => [...prev, newImage]);
      setSelectedId(newImage.id);
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function loadTemplate(template: Template) {
    commitHistory();

    setElements(template.create(selectedPreset));
    setCanvasBackground(template.background);
    setSelectedId(null);
    setCurrentProjectId(null);
    setProjectName(template.name);
    setSaveStatus("Template loaded. Not saved to backend yet.");
  }

  function updateElement(id: string, changes: Partial<CanvasElement>) {
    commitHistory();

    setElements((prev) =>
      prev.map((element) => {
        if (element.id !== id) return element;

        const next = {
          ...element,
          ...changes,
        } as CanvasElement;

        if ("x" in next) next.x = applySnap(next.x);
        if ("y" in next) next.y = applySnap(next.y);

        return next;
      })
    );
  }

  function updateSelectedElement(key: string, value: string | number) {
    if (!selectedId) return;

    commitHistory();

    setElements((prev) =>
      prev.map((element) =>
        element.id === selectedId
          ? ({
              ...element,
              [key]: value,
            } as CanvasElement)
          : element
      )
    );
  }

  function deleteSelectedElement() {
    if (!selectedId) return;

    commitHistory();
    setElements((prev) => prev.filter((element) => element.id !== selectedId));
    setSelectedId(null);
  }

  function duplicateSelectedElement() {
    if (!selectedElement) return;

    commitHistory();

    const duplicatedElement: CanvasElement = {
      ...selectedElement,
      id: crypto.randomUUID(),
      x: selectedElement.x + 24,
      y: selectedElement.y + 24,
    };

    setElements((prev) => [...prev, duplicatedElement]);
    setSelectedId(duplicatedElement.id);
  }

  function bringSelectedForward() {
    if (!selectedId) return;

    commitHistory();

    setElements((prev) => {
      const index = prev.findIndex((element) => element.id === selectedId);

      if (index === -1 || index === prev.length - 1) {
        return prev;
      }

      const updated = [...prev];
      const current = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = current;

      return updated;
    });
  }

  function sendSelectedBackward() {
    if (!selectedId) return;

    commitHistory();

    setElements((prev) => {
      const index = prev.findIndex((element) => element.id === selectedId);

      if (index <= 0) {
        return prev;
      }

      const updated = [...prev];
      const current = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = current;

      return updated;
    });
  }

  function undo() {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;

      const previousSnapshot = prevPast[prevPast.length - 1];
      const remainingPast = prevPast.slice(0, -1);

      setFuture((prevFuture) => [getSnapshot(), ...prevFuture].slice(0, 50));
      restoreSnapshot(previousSnapshot);

      return remainingPast;
    });
  }

  function redo() {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;

      const nextSnapshot = prevFuture[0];
      const remainingFuture = prevFuture.slice(1);

      setPast((prevPast) => [...prevPast, getSnapshot()].slice(-50));
      restoreSnapshot(nextSnapshot);

      return remainingFuture;
    });
  }

  function alignSelected(alignment: string) {
    if (!selectedElement) return;

    commitHistory();

    const bounds = getElementBounds(selectedElement);

    let changes: Partial<CanvasElement> = {};

    if (alignment === "left") {
      changes = { x: 0 };
    }

    if (alignment === "center") {
      changes = {
        x: (selectedPreset.previewWidth - bounds.width) / 2,
      };
    }

    if (alignment === "right") {
      changes = {
        x: selectedPreset.previewWidth - bounds.width,
      };
    }

    if (alignment === "top") {
      changes = { y: 0 };
    }

    if (alignment === "middle") {
      changes = {
        y: (selectedPreset.previewHeight - bounds.height) / 2,
      };
    }

    if (alignment === "bottom") {
      changes = {
        y: selectedPreset.previewHeight - bounds.height,
      };
    }

    setElements((prev) =>
      prev.map((element) =>
        element.id === selectedElement.id
          ? ({
              ...element,
              ...changes,
            } as CanvasElement)
          : element
      )
    );
  }

  function clearCanvas() {
    commitHistory();

    setElements([]);
    setSelectedId(null);
    setCurrentProjectId(null);
    setProjectName("Untitled Design");
    setSaveStatus("Canvas cleared. Not saved to backend yet.");
  }

  function createThumbnail() {
    const stage = stageRef.current;

    if (!stage) return null;

    try {
      return stage.toDataURL({
        pixelRatio: 0.4,
        mimeType: "image/png",
      });
    } catch {
      return null;
    }
  }

  async function refreshProjects() {
    if (!token) return;

    try {
      const loadedProjects = await getProjects(token);
      setProjects(loadedProjects);
      setSaveStatus("Project library refreshed.");
    } catch (error) {
      console.error(error);
      setSaveStatus("Project library could not be loaded. Login again.");
    }
  }

  async function saveDesign() {
    if (!token) {
      setSaveStatus("Login required before saving.");
      return;
    }

    try {
      setSaveStatus("Saving to backend...");

      const snapshot = getSnapshot();
      const thumbnail = createThumbnail();
      const safeProjectName = projectName.trim() || "Untitled Design";

      if (currentProjectId) {
        const updatedProject = await updateProject(
          currentProjectId,
          {
            name: safeProjectName,
            snapshot,
            thumbnail,
          },
          token
        );

        setCurrentProjectId(updatedProject.id);
        setProjectName(updatedProject.name);
        setSaveStatus(`Saved to backend: ${updatedProject.name}`);
        saveSnapshot(snapshot);
        await refreshProjects();
        return;
      }

      const createdProject = await createProject(
        {
          name: safeProjectName,
          snapshot,
          thumbnail,
        },
        token
      );

      setCurrentProjectId(createdProject.id);
      setProjectName(createdProject.name);
      setSaveStatus(`Created in backend: ${createdProject.name}`);
      saveSnapshot(snapshot);
      await refreshProjects();
    } catch (error) {
      console.error(error);
      setSaveStatus("Backend save failed. Login again or check backend.");
      saveSnapshot(getSnapshot());
    }
  }

  async function loadProjectFromBackend(id: string) {
    if (!token) {
      setSaveStatus("Login required before loading.");
      return;
    }

    try {
      setSaveStatus("Loading project from backend...");

      const fullProject = await getProjectById(id, token);
      const snapshot = parseProjectSnapshot(fullProject);

      commitHistory();
      restoreSnapshot(snapshot);
      setCurrentProjectId(fullProject.id);
      setProjectName(fullProject.name);
      setSaveStatus(`Loaded from backend: ${fullProject.name}`);
      saveSnapshot(snapshot);
    } catch (error) {
      console.error(error);
      setSaveStatus("Project could not be loaded from backend.");
    }
  }

  async function duplicateProjectFromBackend(id: string) {
    if (!token) {
      setSaveStatus("Login required before duplicating.");
      return;
    }

    try {
      setSaveStatus("Duplicating project...");

      const sourceProject = await getProjectById(id, token);
      const snapshot = parseProjectSnapshot(sourceProject);

      const duplicatedProject = await createProject(
        {
          name: `${sourceProject.name} Copy`,
          snapshot,
          thumbnail: sourceProject.thumbnail,
        },
        token
      );

      setCurrentProjectId(duplicatedProject.id);
      setProjectName(duplicatedProject.name);
      restoreSnapshot(snapshot);
      saveSnapshot(snapshot);
      setSaveStatus(`Duplicated: ${duplicatedProject.name}`);
      await refreshProjects();
    } catch (error) {
      console.error(error);
      setSaveStatus("Project could not be duplicated.");
    }
  }

  async function deleteProjectFromBackend(id: string) {
    if (!token) {
      setSaveStatus("Login required before deleting.");
      return;
    }

    const confirmed = window.confirm("Bu projeyi silmek istiyor musun?");

    if (!confirmed) return;

    try {
      await deleteProject(id, token);

      if (currentProjectId === id) {
        setCurrentProjectId(null);
        setProjectName("Untitled Design");
      }

      setSaveStatus("Project deleted from backend.");
      await refreshProjects();
    } catch (error) {
      console.error(error);
      setSaveStatus("Project could not be deleted.");
    }
  }

  async function loadSavedDesign() {
    if (!token) {
      const localSnapshot = loadSnapshot();

      if (localSnapshot) {
        restoreSnapshot(localSnapshot);
        setSaveStatus("Loaded local autosave.");
        return;
      }

      setSaveStatus("Login required before backend loading.");
      return;
    }

    try {
      setSaveStatus("Loading latest project from backend...");

      const loadedProjects = await getProjects(token);
      setProjects(loadedProjects);

      if (loadedProjects.length === 0) {
        const localSnapshot = loadSnapshot();

        if (localSnapshot) {
          restoreSnapshot(localSnapshot);
          setSaveStatus("No backend project found. Loaded local autosave.");
          return;
        }

        setSaveStatus("No saved project found.");
        return;
      }

      const latestProject = loadedProjects[0];

      await loadProjectFromBackend(latestProject.id);
    } catch (error) {
      console.error(error);

      const localSnapshot = loadSnapshot();

      if (localSnapshot) {
        restoreSnapshot(localSnapshot);
        setSaveStatus("Backend load failed. Loaded local autosave.");
        return;
      }

      setSaveStatus("Backend load failed and no local autosave was found.");
    }
  }

  async function generateAiSuggestion() {
    if (!token) {
      setAiResult("Login required before using AI.");
      return;
    }

    const prompt = aiPrompt.trim();

    if (!prompt) {
      setAiResult("Once bir kampanya ya da marka fikri yaz.");
      return;
    }

    try {
      setAiResult("Generating caption from backend...");

      const response = await generateCaption(prompt, token);

      const result = `Title: ${response.title}
Subtitle: ${response.subtitle}
CTA: ${response.cta}
Hashtags: ${response.hashtags.join(" ")}`;

      setAiResult(result);
    } catch (error) {
      console.error(error);
      setAiResult("AI caption could not be generated.");
    }
  }

  async function applyAiToCanvas() {
    if (!token) {
      setAiResult("Login required before using AI.");
      return;
    }

    const prompt = aiPrompt.trim();

    if (!prompt) return;

    try {
      setAiResult("Generating template from backend...");

      const aiTemplate = await generateTemplate(prompt, token);

      commitHistory();

      const newElements: CanvasElement[] = [
        createRect({
          x: 0,
          y: 0,
          width: selectedPreset.previewWidth,
          height: selectedPreset.previewHeight,
          fill: aiTemplate.background,
        }),
        createCircle({
          x: selectedPreset.previewWidth - 80,
          y: 90,
          radius: 80,
          fill: aiTemplate.accentColor,
          opacity: 0.45,
        }),
        createText({
          x: 56,
          y: 120,
          width: Math.max(selectedPreset.previewWidth - 112, 220),
          text: aiTemplate.title,
          fontSize: 42,
          fontFamily: "Trebuchet MS",
          fontStyle: "bold",
          fill: aiTemplate.background === "#020617" ? "#ffffff" : "#111827",
        }),
        createText({
          x: 60,
          y: 240,
          width: Math.max(selectedPreset.previewWidth - 120, 220),
          text: aiTemplate.subtitle,
          fontSize: 24,
          fill: aiTemplate.background === "#020617" ? "#cbd5e1" : "#475569",
        }),
        createRect({
          x: 60,
          y: 330,
          width: 230,
          height: 56,
          fill: aiTemplate.accentColor,
          cornerRadius: 14,
        }),
        createText({
          x: 92,
          y: 345,
          width: 170,
          text: aiTemplate.cta,
          fontSize: 22,
          fontStyle: "bold",
          fill: "#ffffff",
        }),
      ];

      setCanvasBackground(aiTemplate.background);
      setElements(newElements);
      setSelectedId(null);
      setCurrentProjectId(null);
      setProjectName("AI Generated Design");
      setAiResult("AI template applied to canvas.");
      setSaveStatus("AI template created from backend. Not saved yet.");
    } catch (error) {
      console.error(error);
      setAiResult("AI template could not be generated.");
    }
  }

  function changeCanvasPreset(presetName: string) {
    const preset = canvasPresets.find((item) => item.name === presetName);

    if (!preset) return;

    commitHistory();

    setSelectedPreset(preset);
    setSelectedId(null);
    setSaveStatus("Canvas size changed. Not saved to backend yet.");
  }

  function changeCanvasBackground(color: string) {
    commitHistory();
    setCanvasBackground(color);
    setSaveStatus("Background changed. Not saved to backend yet.");
  }

  function setShowGridWithHistory(value: boolean) {
    commitHistory();
    setShowGrid(value);
  }

  function setSnapToGridWithHistory(value: boolean) {
    commitHistory();
    setSnapToGrid(value);
  }

  useEffect(() => {
    const storedToken = getStoredToken();
    const storedUser = getStoredUser();

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
      setSaveStatus(`Logged in as ${storedUser.name}`);
    }

    const snapshot = loadSnapshot();

    if (snapshot) {
      restoreSnapshot(snapshot);
    }
  }, []);

  useEffect(() => {
    if (token) {
      refreshProjects();
    }
  }, [token]);

  useEffect(() => {
    saveSnapshot(getSnapshot());
  }, [elements, canvasBackground, selectedPreset, showGrid, snapToGrid]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if (isTyping) return;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") {
        event.preventDefault();
        duplicateSelectedElement();
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteSelectedElement();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedElement, selectedId, elements, past, future]);

  if (!token || !user) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <main className="app-shell">
      <LeftSidebar
        elements={elements}
        selectedId={selectedId}
        templates={templates}
        projects={projects}
        currentProjectId={currentProjectId}
        fileInputRef={fileInputRef}
        aiPrompt={aiPrompt}
        aiResult={aiResult}
        setAiPrompt={setAiPrompt}
        setSelectedId={setSelectedId}
        newBlankDesign={newBlankDesign}
        addText={addText}
        addShape={addShape}
        addCircle={addCircle}
        addLine={addLine}
        openImagePicker={openImagePicker}
        handleImageUpload={handleImageUpload}
        loadTemplate={loadTemplate}
        generateAiSuggestion={generateAiSuggestion}
        applyAiToCanvas={applyAiToCanvas}
        refreshProjects={refreshProjects}
        loadProjectFromBackend={loadProjectFromBackend}
        duplicateProjectFromBackend={duplicateProjectFromBackend}
        deleteProjectFromBackend={deleteProjectFromBackend}
      />

      <section className="workspace">
        <Topbar
          selectedPreset={selectedPreset}
          projectName={projectName}
          setProjectName={setProjectName}
          user={user}
          canUndo={past.length > 0}
          canRedo={future.length > 0}
          undo={undo}
          redo={redo}
          saveDesign={saveDesign}
          loadSavedDesign={loadSavedDesign}
          exportPng={() => exportImage(stageRef.current, selectedPreset, "png")}
          exportJpeg={() =>
            exportImage(stageRef.current, selectedPreset, "jpeg")
          }
          exportPdfFile={() => exportPdf(stageRef.current, selectedPreset)}
          logout={logout}
        />

        <div className="save-status-bar">
          <span>{projectName}</span>
          <span>{saveStatus}</span>
        </div>

        <div className="canvas-area">
          <CanvasStage
            stageRef={stageRef}
            elements={elements}
            selectedId={selectedId}
            selectedPreset={selectedPreset}
            canvasBackground={canvasBackground}
            showGrid={showGrid}
            setSelectedId={setSelectedId}
            updateElement={updateElement}
          />
        </div>
      </section>

      <RightSidebar
        selectedElement={selectedElement}
        selectedPreset={selectedPreset}
        canvasBackground={canvasBackground}
        showGrid={showGrid}
        snapToGrid={snapToGrid}
        changeCanvasPreset={changeCanvasPreset}
        changeCanvasBackground={changeCanvasBackground}
        setShowGridWithHistory={setShowGridWithHistory}
        setSnapToGridWithHistory={setSnapToGridWithHistory}
        clearCanvas={clearCanvas}
        duplicateSelectedElement={duplicateSelectedElement}
        bringSelectedForward={bringSelectedForward}
        sendSelectedBackward={sendSelectedBackward}
        alignSelected={alignSelected}
        updateSelectedElement={updateSelectedElement}
        deleteSelectedElement={deleteSelectedElement}
      />
    </main>
  );
}