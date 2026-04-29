const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export type AiCaptionResponse = {
  title: string;
  subtitle: string;
  cta: string;
  hashtags: string[];
};

export type AiTemplateResponse = {
  background: string;
  accentColor: string;
  title: string;
  subtitle: string;
  cta: string;
};

export async function generateCaption(
  prompt: string,
  token: string
): Promise<AiCaptionResponse> {
  const response = await fetch(`${API_BASE_URL}/api/ai/generate-caption`, {
    method: "POST",
    headers: createAuthHeaders(token),
    body: JSON.stringify({
      prompt,
    }),
  });

  if (!response.ok) {
    throw new Error("AI caption could not be generated.");
  }

  return response.json();
}

export async function generateTemplate(
  prompt: string,
  token: string
): Promise<AiTemplateResponse> {
  const response = await fetch(`${API_BASE_URL}/api/ai/generate-template`, {
    method: "POST",
    headers: createAuthHeaders(token),
    body: JSON.stringify({
      prompt,
    }),
  });

  if (!response.ok) {
    throw new Error("AI template could not be generated.");
  }

  return response.json();
}

function createAuthHeaders(token: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}