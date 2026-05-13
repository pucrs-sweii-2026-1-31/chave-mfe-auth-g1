import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authTheme } from "../auth/theme";
import AuthApp from "./AuthApp";

const testUser = {
  id: "user-1",
  email: "maria@example.com",
  name: "Maria Silva",
  roles: ["user"],
  isActive: true,
  createdAt: "2026-05-06T00:00:00.000Z",
  updatedAt: "2026-05-06T00:00:00.000Z",
};

const authResponse = {
  accessToken: "access-token",
  tokenType: "Bearer",
  expiresInSeconds: 900,
  user: testUser,
};

function renderAuthApp(initialPath: string) {
  return render(
    <ThemeProvider theme={authTheme}>
      <CssBaseline />
      <MemoryRouter initialEntries={[initialPath]}>
        <AuthApp />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
      ...init,
    }),
  );
}

function getJsonRequestBody(fetchMock: ReturnType<typeof vi.fn>, path: string) {
  const call = fetchMock.mock.calls.find(([url]) => String(url).endsWith(path));
  const init = call?.[1] as RequestInit | undefined;

  return JSON.parse(String(init?.body));
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("AuthApp", () => {
  it("redirects anonymous users away from protected routes", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("No session"))));

    renderAuthApp("/profile");

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
  });

  it("logs in and sends credentials-supported API requests", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return Promise.reject(new Error("No session"));
      }

      if (url.endsWith("/auth/login")) {
        return jsonResponse(authResponse);
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/login");

    await userEvent.type(screen.getByRole("textbox", { name: /e-mail/i }), "maria@example.com");
    await userEvent.type(screen.getByLabelText(/senha/i, { selector: "input" }), "Strong123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("heading", { name: "Conta" })).toBeInTheDocument();
    expect(screen.getByText("maria@example.com")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/auth/login",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
      }),
    );
  });

  it("registers and establishes session state", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return Promise.reject(new Error("No session"));
      }

      if (url.endsWith("/auth/register")) {
        return jsonResponse(authResponse);
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/register");

    await userEvent.type(screen.getByRole("textbox", { name: "Nome" }), "Maria");
    await userEvent.type(screen.getByRole("textbox", { name: "Sobrenome" }), "Silva");
    await userEvent.type(screen.getByRole("textbox", { name: "E-mail" }), "maria@example.com");
    await userEvent.type(screen.getByLabelText(/senha/i, { selector: "input" }), "Strong123");
    await userEvent.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(await screen.findByRole("heading", { name: "Conta" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/auth/register",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
      }),
    );
    expect(getJsonRequestBody(fetchMock, "/auth/register")).toEqual({
      email: "maria@example.com",
      password: "Strong123",
      name: "Maria Silva",
    });
  });

  it("renders profile after startup refresh", async () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(authResponse)));

    renderAuthApp("/profile");

    expect(await screen.findByRole("heading", { name: "Conta" })).toBeInTheDocument();
    expect(screen.getByDisplayValue("Maria")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Silva")).toBeInTheDocument();
  });

  it("updates profile through the backend name field", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return jsonResponse(authResponse);
      }

      if (url.endsWith("/users/me")) {
        return jsonResponse({
          ...testUser,
          name: "Maria Souza",
        });
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/profile");

    await screen.findByRole("heading", { name: "Conta" });
    const lastNameInput = screen.getByRole("textbox", { name: /sobrenome/i });
    await userEvent.clear(lastNameInput);
    await userEvent.type(lastNameInput, "Souza");
    await userEvent.click(screen.getByRole("button", { name: "Salvar perfil" }));

    expect(await screen.findByText("Perfil atualizado.")).toBeInTheDocument();
    expect(getJsonRequestBody(fetchMock, "/users/me")).toEqual({ name: "Maria Souza" });
  });

  it("logs out and clears session state", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return jsonResponse(authResponse);
      }

      if (url.endsWith("/auth/logout")) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/profile");

    await screen.findByRole("heading", { name: "Conta" });
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));

    expect(await screen.findByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/auth/logout",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
      }),
    );
  });

  it("supports the forgot password flow", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return Promise.reject(new Error("No session"));
      }

      if (url.endsWith("/auth/forgot-password")) {
        return jsonResponse({
          message: "If this account exists, a reset link was generated.",
          resetUrl: "http://localhost:4001/reset-password?token=reset-token",
        });
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/forgot-password");

    await userEvent.type(screen.getByRole("textbox", { name: "E-mail" }), "maria@example.com");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(
      await screen.findByText("Se esta conta existir, um link de redefinição foi gerado."),
    ).toBeInTheDocument();
    expect(screen.getByText("http://localhost:4001/reset-password?token=reset-token")).toBeInTheDocument();
  });

  it("supports the reset password flow", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return Promise.reject(new Error("No session"));
      }

      if (url.endsWith("/auth/reset-password")) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/reset-password?token=reset-token");

    await userEvent.type(screen.getByLabelText(/nova senha/i, { selector: "input" }), "NewStrong123");
    await userEvent.click(screen.getByRole("button", { name: "Atualizar senha" }));

    await waitFor(() => {
      expect(screen.getByText("Senha redefinida com sucesso.")).toBeInTheDocument();
    });
  });

  it("supports the change password flow with no-content backend responses", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.endsWith("/auth/refresh")) {
        return jsonResponse(authResponse);
      }

      if (url.endsWith("/auth/change-password")) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAuthApp("/change-password");

    await screen.findByRole("heading", { name: "Alterar senha" });
    await userEvent.type(screen.getByLabelText(/senha atual/i, { selector: "input" }), "Strong123");
    await userEvent.type(screen.getByLabelText(/nova senha/i, { selector: "input" }), "NewStrong123");
    await userEvent.click(screen.getByRole("button", { name: "Alterar senha" }));

    expect(await screen.findByText("Senha alterada com sucesso.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/auth/change-password",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
      }),
    );
  });
});
