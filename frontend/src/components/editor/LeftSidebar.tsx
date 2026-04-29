import type { ChangeEvent, RefObject } from "react";
import type { CanvasElement, Template } from "../../types/editor";
import type { ProjectListItem } from "../../utils/projectApi";

type LeftSidebarProps = {
  elements: CanvasElement[];
  selectedId: string | null;
  templates: Template[];
  projects: ProjectListItem[];
  currentProjectId: string | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  aiPrompt: string;
  aiResult: string;
  setAiPrompt: (value: string) => void;
  setSelectedId: (id: string) => void;
  newBlankDesign: () => void;
  addText: () => void;
  addShape: () => void;
  addCircle: () => void;
  addLine: () => void;
  openImagePicker: () => void;
  handleImageUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  loadTemplate: (template: Template) => void;
  generateAiSuggestion: () => void;
  applyAiToCanvas: () => void;
  refreshProjects: () => void;
  loadProjectFromBackend: (id: string) => void;
  duplicateProjectFromBackend: (id: string) => void;
  deleteProjectFromBackend: (id: string) => void;
};

export function LeftSidebar({
  elements,
  selectedId,
  templates,
  projects,
  currentProjectId,
  fileInputRef,
  aiPrompt,
  aiResult,
  setAiPrompt,
  setSelectedId,
  newBlankDesign,
  addText,
  addShape,
  addCircle,
  addLine,
  openImagePicker,
  handleImageUpload,
  loadTemplate,
  generateAiSuggestion,
  applyAiToCanvas,
  refreshProjects,
  loadProjectFromBackend,
  duplicateProjectFromBackend,
  deleteProjectFromBackend,
}: LeftSidebarProps) {
  function getLayerName(element: CanvasElement) {
    if (element.type === "text") {
      return `Text: ${element.text.slice(0, 16)}`;
    }

    if (element.type === "image") {
      return `Image: ${element.name.slice(0, 16)}`;
    }

    if (element.type === "circle") {
      return "Circle";
    }

    if (element.type === "line") {
      return "Line";
    }

    return "Shape";
  }

  return (
    <aside className="left-sidebar">
      <h2>ContentForge</h2>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden-input"
        onChange={handleImageUpload}
      />

      <div className="tool-section">
        <p className="section-title">Design</p>
        <button className="primary-sidebar-button" onClick={newBlankDesign}>
          New Design
        </button>
      </div>

      <div className="tool-section">
        <p className="section-title">Tools</p>
        <button onClick={addText}>Add Text</button>
        <button onClick={addShape}>Add Rectangle</button>
        <button onClick={addCircle}>Add Circle</button>
        <button onClick={addLine}>Add Line</button>
        <button onClick={openImagePicker}>Upload Image</button>
      </div>

      <div className="tool-section">
        <div className="section-header-row">
          <p className="section-title">Project Library</p>
          <button className="tiny-button" onClick={refreshProjects}>
            Refresh
          </button>
        </div>

        {projects.length === 0 ? (
          <p className="empty-state">No backend projects yet.</p>
        ) : (
          <div className="project-list">
            {projects.map((project) => (
              <div
                key={project.id}
                className={
                  currentProjectId === project.id
                    ? "project-card active-project-card"
                    : "project-card"
                }
              >
                <button
                  className="project-load-button"
                  onClick={() => loadProjectFromBackend(project.id)}
                >
                  <div className="project-thumbnail">
                    {project.thumbnail ? (
                      <img src={project.thumbnail} alt={project.name} />
                    ) : (
                      <span>No Preview</span>
                    )}
                  </div>

                  <span>{project.name}</span>
                  <small>
                    {new Date(project.updatedAt).toLocaleString("tr-TR")}
                  </small>
                </button>

                <div className="project-card-actions">
                  <button
                    className="project-mini-action"
                    onClick={() => duplicateProjectFromBackend(project.id)}
                    title="Duplicate project"
                  >
                    ⧉
                  </button>

                  <button
                    className="project-delete-button"
                    onClick={() => deleteProjectFromBackend(project.id)}
                    title="Delete project"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="tool-section">
        <p className="section-title">Templates</p>
        {templates.map((template) => (
          <button key={template.name} onClick={() => loadTemplate(template)}>
            {template.name}
          </button>
        ))}
      </div>

      <div className="tool-section">
        <p className="section-title">AI Assistant Mock</p>
        <textarea
          className="ai-prompt"
          placeholder="Example: kahve dukkani kampanyasi"
          value={aiPrompt}
          onChange={(event) => setAiPrompt(event.target.value)}
        />
        <button onClick={generateAiSuggestion}>Generate Caption</button>
        <button onClick={applyAiToCanvas}>Apply AI Template</button>

        {aiResult && <pre className="ai-result">{aiResult}</pre>}
      </div>

      <div className="tool-section">
        <p className="section-title">Layers</p>

        {elements.length === 0 ? (
          <p className="empty-state">No layers yet.</p>
        ) : (
          <div className="layer-list">
            {[...elements].reverse().map((element) => (
              <button
                key={element.id}
                className={
                  selectedId === element.id
                    ? "layer-item active-layer"
                    : "layer-item"
                }
                onClick={() => setSelectedId(element.id)}
              >
                {getLayerName(element)}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}