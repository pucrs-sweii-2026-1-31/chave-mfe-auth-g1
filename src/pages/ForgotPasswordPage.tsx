import { FormEvent, useMemo, useState } from "react";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { forgotPassword } from "../api/client";
import { emailHelpText, isValidEmail } from "../auth/validation";
import { AuthLayout, AuthLink } from "../components/AuthLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const emailError = useMemo(() => emailHelpText(email), [email]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!isValidEmail(email)) {
      return;
    }

    setError(null);
    setMessage(null);
    setResetUrl(null);
    setLoading(true);

    try {
      const response = await forgotPassword(email.trim());
      setMessage("Se esta conta existir, um link de redefinição foi gerado.");
      setResetUrl(response.resetUrl ?? null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível solicitar a redefinição de senha.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Redefinir acesso"
      subtitle="Informe seu e-mail para iniciar a redefinição de senha."
      footer={
        <Typography>
          Lembrou a senha? <AuthLink to="/login">Entrar</AuthLink>
        </Typography>
      }
    >
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {message ? <Alert severity="success">{message}</Alert> : null}
        {resetUrl ? <Alert severity="info">{resetUrl}</Alert> : null}
        <TextField
          autoComplete="email"
          error={submitted && Boolean(emailError)}
          helperText={submitted ? emailError : undefined}
          label="E-mail"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <Button
          disabled={loading}
          startIcon={<MailOutlineIcon />}
          type="submit"
          variant="contained"
        >
          {loading ? "Enviando link" : "Enviar link"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
