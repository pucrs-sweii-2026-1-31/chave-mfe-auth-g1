import { FormEvent, useEffect, useState } from "react";
import LogoutIcon from "@mui/icons-material/Logout";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import SaveIcon from "@mui/icons-material/Save";
import { Alert, Box, Button, Chip, Container, Link, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { isNonEmpty } from "../auth/validation";

export default function ProfilePage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: "", lastName: "" });
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (auth.user) {
      setForm({
        firstName: auth.user.firstName,
        lastName: auth.user.lastName,
      });
    }
  }, [auth.user]);

  const canSubmit = isNonEmpty(form.firstName) && isNonEmpty(form.lastName);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!canSubmit) {
      return;
    }

    setError(null);
    setMessage(null);
    setSaving(true);

    try {
      await auth.updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      });
      setMessage("Perfil atualizado.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível atualizar o perfil.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await auth.logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: { xs: 3, sm: 5 } }}>
      <Container maxWidth="md">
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
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="space-between">
              <Box>
                <Typography component="h1" variant="h4">
                  Conta
                </Typography>
                <Typography color="text.secondary">{auth.user?.email}</Typography>
              </Box>
              <Button
                disabled={loggingOut}
                onClick={handleLogout}
                startIcon={<LogoutIcon />}
                variant="outlined"
              >
                {loggingOut ? "Saindo" : "Sair"}
              </Button>
            </Stack>

            <Stack direction="row" flexWrap="wrap" spacing={1} useFlexGap>
              {(auth.user?.roles ?? []).map((role) => (
                <Chip key={role} label={role} />
              ))}
            </Stack>

            <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
              {error ? <Alert severity="error">{error}</Alert> : null}
              {message ? <Alert severity="success">{message}</Alert> : null}
              <TextField
                autoComplete="given-name"
                error={submitted && !isNonEmpty(form.firstName)}
                helperText={submitted && !isNonEmpty(form.firstName) ? "Informe seu nome." : undefined}
                label="Nome"
                onChange={(event) =>
                  setForm((current) => ({ ...current, firstName: event.target.value }))
                }
                required
                value={form.firstName}
              />
              <TextField
                autoComplete="family-name"
                error={submitted && !isNonEmpty(form.lastName)}
                helperText={submitted && !isNonEmpty(form.lastName) ? "Informe seu sobrenome." : undefined}
                label="Sobrenome"
                onChange={(event) =>
                  setForm((current) => ({ ...current, lastName: event.target.value }))
                }
                required
                value={form.lastName}
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Button
                  disabled={saving}
                  startIcon={<SaveIcon />}
                  type="submit"
                  variant="contained"
                >
                  {saving ? "Salvando" : "Salvar perfil"}
                </Button>
                <Button
                  component={RouterLink}
                  startIcon={<ManageAccountsIcon />}
                  to="/change-password"
                  variant="text"
                >
                  Alterar senha
                </Button>
              </Stack>
            </Stack>

            <Typography color="text.secondary">
              Precisa usar outra conta?{" "}
              <Link component={RouterLink} to="/login">
                Ir para entrada
              </Link>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
