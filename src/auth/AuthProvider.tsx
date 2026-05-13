import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  refreshSession,
  register as registerRequest,
  updateProfile as updateProfileRequest,
} from "../api/client";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

type AuthContextValue = {
  accessToken: string | null;
  status: AuthStatus;
  user: AuthUser | null;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  const applySession = useCallback((response: AuthResponse) => {
    setAccessToken(response.accessToken);
    setUser(response.user);
    setStatus("authenticated");
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus("anonymous");
  }, []);

  useEffect(() => {
    let cancelled = false;

    refreshSession()
      .then((response) => {
        if (!cancelled) {
          applySession(response);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applySession, clearSession]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      applySession(await loginRequest(payload));
    },
    [applySession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      applySession(await registerRequest(payload));
    },
    [applySession],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest(accessToken);
    } finally {
      clearSession();
    }
  }, [accessToken, clearSession]);

  const refreshUser = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    setUser(await getCurrentUser(accessToken));
  }, [accessToken]);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      if (!accessToken) {
        throw new Error("Autenticação obrigatória.");
      }

      setUser(await updateProfileRequest(accessToken, payload));
    },
    [accessToken],
  );

  const value = useMemo(
    () => ({
      accessToken,
      status,
      user,
      login,
      logout,
      refreshUser,
      register,
      updateProfile,
    }),
    [accessToken, status, user, login, logout, refreshUser, register, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
