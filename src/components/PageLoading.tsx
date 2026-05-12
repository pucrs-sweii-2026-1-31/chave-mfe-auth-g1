import { Box, CircularProgress, Typography } from "@mui/material";

export function PageLoading() {
  return (
    <Box
      aria-live="polite"
      sx={{ display: "grid", minHeight: "100vh", placeItems: "center", p: 3 }}
    >
      <Box sx={{ display: "grid", justifyItems: "center", gap: 2 }}>
        <CircularProgress aria-label="Loading" />
        <Typography color="text.secondary">Loading</Typography>
      </Box>
    </Box>
  );
}
