import { Navigate, useLocation } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { useAuth } from "./AuthProvider";

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === "loading") {
    return (
      <Box
        aria-live="polite"
        sx={{ display: "grid", minHeight: "60vh", placeItems: "center", gap: 2 }}
      >
        <CircularProgress aria-label="Carregando sessão" />
        <Typography color="text.secondary">Verificando sua sessão</Typography>
      </Box>
    );
  }

  if (auth.status !== "authenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
