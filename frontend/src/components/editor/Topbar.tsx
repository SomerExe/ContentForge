import type { CanvasPreset } from "../../types/editor";
import type { AuthUser } from "../../utils/authApi";

type TopbarProps = {
  selectedPreset: CanvasPreset;
  projectName: string;
  setProjectName: (value: string) => void;
  user: AuthUser;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  saveDesign: () => void;
  loadSavedDesign: () => void;
  exportPng: () => void;
  exportJpeg: () => void;
  exportPdfFile: () => void;
  logout: () => void;
};

export function Topbar({
  selectedPreset,
  projectName,
  setProjectName,
  user,
  canUndo,
  canRedo,
  undo,
  redo,
  saveDesign,
  loadSavedDesign,
  exportPng,
  exportJpeg,
  exportPdfFile,
  logout,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-project-info">
        <input
          className="project-name-input"
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          placeholder="Untitled Design"
        />
        <span>
          {selectedPreset.width} x {selectedPreset.height} px
        </span>
      </div>

      <div className="topbar-actions">
        <span className="user-badge">{user.name}</span>

        <button onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button onClick={redo} disabled={!canRedo}>
          Redo
        </button>
        <button onClick={saveDesign}>Save</button>
        <button onClick={loadSavedDesign}>Load Latest</button>
        <button onClick={exportPng}>PNG</button>
        <button onClick={exportJpeg}>JPEG</button>
        <button className="export-button" onClick={exportPdfFile}>
          PDF
        </button>
        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}