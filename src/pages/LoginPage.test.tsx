import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth/AuthProvider";
import { authTheme } from "../auth/theme";
import LoginPage from "./LoginPage";

beforeEach(() => {
  vi.restoreAllMocks();
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("No session"))));
});

function renderLoginPage() {
  return render(
    <ThemeProvider theme={authTheme}>
      <CssBaseline />
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe("LoginPage", () => {
  it("renders visible login controls", () => {
    renderLoginPage();

    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /e-mail/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/senha/i, { selector: "input" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
    expect(screen.getByRole("link", { name: "Criar uma" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Esqueceu sua senha?" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
  });
});
