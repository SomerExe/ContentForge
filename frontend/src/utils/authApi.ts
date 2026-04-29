const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

const authTokenKey = "contentforge-auth-token";
const authUserKey = "contentforge-auth-user";

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response);
    throw new Error(message || "Register failed.");
  }

  return response.json();
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await getErrorMessage(response);
    throw new Error(message || "Login failed.");
  }

  return response.json();
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/api/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const message = await getErrorMessage(response);
    throw new Error(message || "Current user could not be loaded.");
  }

  return response.json();
}

export function saveAuthSession(auth: AuthResponse) {
  localStorage.setItem(authTokenKey, auth.token);
  localStorage.setItem(authUserKey, JSON.stringify(auth.user));
}

export function getStoredToken() {
  return localStorage.getItem(authTokenKey);
}

export function getStoredUser(): AuthUser | null {
  const rawUser = localStorage.getItem(authUserKey);

  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser) as AuthUser;
  } catch {
    localStorage.removeItem(authUserKey);
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem(authTokenKey);
  localStorage.removeItem(authUserKey);
}

async function getErrorMessage(response: Response) {
  try {
    const data = await response.json();

    if (typeof data?.message === "string") {
      return data.message;
    }

    return "";
  } catch {
    return "";
  }
}