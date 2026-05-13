import { FormEvent, useMemo, useState } from "react";
import PasswordIcon from "@mui/icons-material/Password";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { changePassword } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { isStrongPassword, passwordHelpText } from "../auth/validation";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";

export default function ChangePasswordPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordError = useMemo(() => passwordHelpText(newPassword), [newPassword]);
  const canSubmit = currentPassword.length > 0 && isStrongPassword(newPassword);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!auth.accessToken) {
      setError("Autenticação obrigatória.");
      return;
    }

    if (!canSubmit) {
      return;
    }

    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await changePassword(auth.accessToken, currentPassword, newPassword);
      setMessage(response.message);
      setCurrentPassword("");
      setNewPassword("");
      setSubmitted(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível alterar a senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Alterar senha"
      subtitle="Atualize a senha desta conta."
      footer={
        <Typography>
          <Button component={RouterLink} to="/profile" variant="text">
            Voltar para a conta
          </Button>
        </Typography>
      }
    >
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {message ? <Alert severity="success">{message}</Alert> : null}
        <PasswordField
          autoComplete="current-password"
          error={submitted && !currentPassword}
          helperText={submitted && !currentPassword ? "Informe sua senha atual." : undefined}
          label="Senha atual"
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
          value={currentPassword}
        />
        <PasswordField
          autoComplete="new-password"
          error={submitted && Boolean(passwordError)}
          helperText={submitted ? passwordError : undefined}
          label="Nova senha"
          onChange={(event) => setNewPassword(event.target.value)}
          required
          value={newPassword}
        />
        <Button
          disabled={loading}
          startIcon={<PasswordIcon />}
          type="submit"
          variant="contained"
        >
          {loading ? "Alterando senha" : "Alterar senha"}
        </Button>
        {message ? (
          <Button onClick={() => navigate("/profile")} variant="outlined">
            Retornar para a conta
          </Button>
        ) : null}
      </Stack>
    </AuthLayout>
  );
}
