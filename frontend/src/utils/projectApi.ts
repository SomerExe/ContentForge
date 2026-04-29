import type { DesignSnapshot } from "../types/editor";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export type ProjectListItem = {
  id: string;
  name: string;
  thumbnail: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectDto = {
  id: string;
  name: string;
  canvasJson: string;
  thumbnail: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SaveProjectPayload = {
  name: string;
  snapshot: DesignSnapshot;
  thumbnail?: string | null;
};

export async function getProjects(token: string): Promise<ProjectListItem[]> {
  const response = await fetch(`${API_BASE_URL}/api/projects`, {
    headers: createAuthHeaders(token),
  });

  if (!response.ok) {
    throw new Error("Projects could not be loaded.");
  }

  return response.json();
}

export async function getProjectById(
  id: string,
  token: string
): Promise<ProjectDto> {
  const response = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
    headers: createAuthHeaders(token),
  });

  if (!response.ok) {
    throw new Error("Project could not be loaded.");
  }

  return response.json();
}

export async function createProject(
  payload: SaveProjectPayload,
  token: string
): Promise<ProjectDto> {
  const response = await fetch(`${API_BASE_URL}/api/projects`, {
    method: "POST",
    headers: createAuthHeaders(token),
    body: JSON.stringify({
      name: payload.name,
      canvasJson: JSON.stringify(payload.snapshot),
      thumbnail: payload.thumbnail ?? null,
    }),
  });

  if (!response.ok) {
    throw new Error("Project could not be created.");
  }

  return response.json();
}

export async function updateProject(
  id: string,
  payload: SaveProjectPayload,
  token: string
): Promise<ProjectDto> {
  const response = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
    method: "PUT",
    headers: createAuthHeaders(token),
    body: JSON.stringify({
      name: payload.name,
      canvasJson: JSON.stringify(payload.snapshot),
      thumbnail: payload.thumbnail ?? null,
    }),
  });

  if (!response.ok) {
    throw new Error("Project could not be updated.");
  }

  return response.json();
}

export async function deleteProject(id: string, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/projects/${id}`, {
    method: "DELETE",
    headers: createAuthHeaders(token),
  });

  if (!response.ok) {
    throw new Error("Project could not be deleted.");
  }
}

export function parseProjectSnapshot(project: ProjectDto): DesignSnapshot {
  const rawCanvasJson = project.canvasJson;

  if (typeof rawCanvasJson === "string") {
    return JSON.parse(rawCanvasJson) as DesignSnapshot;
  }

  return rawCanvasJson as unknown as DesignSnapshot;
}

function createAuthHeaders(token: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}