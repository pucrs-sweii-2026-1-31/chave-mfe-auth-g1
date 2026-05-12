export type AuthRole = "admin" | "staff" | "user" | "gestor" | "participante" | string;

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: AuthRole[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthResponse = {
  accessToken: string;
  tokenType?: "Bearer";
  expiresInSeconds?: number;
  user: AuthUser;
};

export type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type UpdateProfilePayload = {
  firstName: string;
  lastName: string;
};

export type MessageResponse = {
  message: string;
  resetUrl?: string;
};

const API_BASE_URL = import.meta.env.VITE_AUTH_API_URL ?? "http://localhost:3001";

type RequestOptions = RequestInit & {
  accessToken?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (options.accessToken) {
    headers.set("Authorization", `Bearer ${options.accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[]; error?: string };

    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }

    return body.message ?? body.error ?? "Request failed";
  } catch {
    return "Request failed";
  }
}

export function register(payload: RegisterPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload: LoginPayload): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function refreshSession(): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/refresh", {
    method: "POST",
  });
}

export function logout(accessToken: string | null): Promise<void> {
  return request<void>("/auth/logout", {
    method: "POST",
    accessToken,
  });
}

export function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return request<AuthUser>("/auth/me", {
    method: "GET",
    accessToken,
  });
}

export function forgotPassword(email: string): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token: string, newPassword: string): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  });
}

export function changePassword(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/change-password", {
    method: "POST",
    accessToken,
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function updateProfile(
  accessToken: string,
  payload: UpdateProfilePayload,
): Promise<AuthUser> {
  return request<AuthUser>("/users/me", {
    method: "PATCH",
    accessToken,
    body: JSON.stringify(payload),
  });
}
