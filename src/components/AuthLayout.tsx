import { ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Container, Link, Paper, Stack, Typography } from "@mui/material";

type AuthLayoutProps = {
  children: ReactNode;
  footer?: ReactNode;
  subtitle?: string;
  title: string;
};

export function AuthLayout({ children, footer, subtitle, title }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        alignItems: "center",
        bgcolor: "background.default",
        display: "flex",
        minHeight: "100vh",
        py: { xs: 3, sm: 6 },
      }}
    >
      <Container maxWidth="sm">
        <Paper
          component="main"
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            p: { xs: 3, sm: 4 },
          }}
        >
          <Stack spacing={3}>
            <Stack spacing={1}>
              <Typography component="h1" variant="h4">
                {title}
              </Typography>
              {subtitle ? (
                <Typography color="text.secondary" sx={{ fontSize: "1rem", lineHeight: 1.6 }}>
                  {subtitle}
                </Typography>
              ) : null}
            </Stack>
            {children}
            {footer ? <Box>{footer}</Box> : null}
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}

export function AuthLink({ children, to }: { children: ReactNode; to: string }) {
  return (
    <Link component={RouterLink} sx={{ fontWeight: 700 }} to={to}>
      {children}
    </Link>
  );
}
