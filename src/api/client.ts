export type AuthRole = "admin" | "staff" | "user" | "gestor" | "participante" | string;

export type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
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

type ApiUser = Omit<AuthUser, "firstName" | "lastName"> & {
  firstName?: string;
  lastName?: string;
};

type ApiAuthResponse = Omit<AuthResponse, "user"> & {
  user: ApiUser;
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

function joinName(firstName: string, lastName: string): string {
  return [firstName, lastName].map((part) => part.trim()).filter(Boolean).join(" ");
}

function splitName(name?: string | null): Pick<AuthUser, "firstName" | "lastName"> {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const [firstName = "", ...rest] = parts;

  return {
    firstName,
    lastName: rest.join(" "),
  };
}

function normalizeUser(user: ApiUser): AuthUser {
  const nameParts = splitName(user.name);

  return {
    ...user,
    firstName: user.firstName ?? nameParts.firstName,
    lastName: user.lastName ?? nameParts.lastName,
  };
}

function normalizeAuthResponse(response: ApiAuthResponse): AuthResponse {
  return {
    ...response,
    user: normalizeUser(response.user),
  };
}

export function register(payload: RegisterPayload): Promise<AuthResponse> {
  return request<ApiAuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
      name: joinName(payload.firstName, payload.lastName),
    }),
  }).then(normalizeAuthResponse);
}

export function login(payload: LoginPayload): Promise<AuthResponse> {
  return request<ApiAuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then(normalizeAuthResponse);
}

export function refreshSession(): Promise<AuthResponse> {
  return request<ApiAuthResponse>("/auth/refresh", {
    method: "POST",
  }).then(normalizeAuthResponse);
}

export function logout(accessToken: string | null): Promise<void> {
  return request<void>("/auth/logout", {
    method: "POST",
    accessToken,
  });
}

export function getCurrentUser(accessToken: string): Promise<AuthUser> {
  return request<ApiUser>("/auth/me", {
    method: "GET",
    accessToken,
  }).then(normalizeUser);
}

export function forgotPassword(email: string): Promise<MessageResponse> {
  return request<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token: string, newPassword: string): Promise<MessageResponse> {
  return request<unknown>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  }).then(() => ({ message: "Senha redefinida com sucesso." }));
}

export function changePassword(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
): Promise<MessageResponse> {
  return request<unknown>("/auth/change-password", {
    method: "POST",
    accessToken,
    body: JSON.stringify({ currentPassword, newPassword }),
  }).then(() => ({ message: "Senha alterada com sucesso." }));
}

export function updateProfile(
  accessToken: string,
  payload: UpdateProfilePayload,
): Promise<AuthUser> {
  return request<ApiUser>("/users/me", {
    method: "PATCH",
    accessToken,
    body: JSON.stringify({ name: joinName(payload.firstName, payload.lastName) }),
  }).then(normalizeUser);
}
