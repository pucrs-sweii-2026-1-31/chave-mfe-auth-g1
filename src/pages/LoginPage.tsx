import { FormEvent, useMemo, useState } from "react";
import LoginIcon from "@mui/icons-material/Login";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { emailHelpText, isValidEmail } from "../auth/validation";
import { AuthLayout, AuthLink } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";

type LocationState = {
  from?: {
    pathname?: string;
  };
};

export default function LoginPage() {
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const emailError = useMemo(() => emailHelpText(email), [email]);
  const canSubmit = isValidEmail(email) && password.length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!canSubmit) {
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await auth.login({ email: email.trim(), password });
      const state = location.state as LocationState | null;
      navigate(state?.from?.pathname ?? "/profile", { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Entrar"
      subtitle="Use sua conta Chave para continuar."
      footer={
        <Stack spacing={1}>
          <Typography>
            Ainda não tem conta? <AuthLink to="/register">Criar uma</AuthLink>
          </Typography>
          <Typography>
            <AuthLink to="/forgot-password">Esqueceu sua senha?</AuthLink>
          </Typography>
        </Stack>
      }
    >
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField
          autoComplete="email"
          error={submitted && Boolean(emailError)}
          helperText={submitted ? emailError : undefined}
          label="E-mail"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <PasswordField
          autoComplete="current-password"
          error={submitted && !password}
          helperText={submitted && !password ? "Informe sua senha." : undefined}
          label="Senha"
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          value={password}
        />
        <Button
          disabled={loading}
          startIcon={<LoginIcon />}
          type="submit"
          variant="contained"
        >
          {loading ? "Entrando" : "Entrar"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
