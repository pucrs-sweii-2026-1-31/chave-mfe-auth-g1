import { FormEvent, useMemo, useState } from "react";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { emailHelpText, isNonEmpty, isStrongPassword, isValidEmail, passwordHelpText } from "../auth/validation";
import { AuthLayout, AuthLink } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";

export default function RegisterPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const emailError = useMemo(() => emailHelpText(form.email), [form.email]);
  const passwordError = useMemo(() => passwordHelpText(form.password), [form.password]);
  const canSubmit =
    isNonEmpty(form.firstName) &&
    isNonEmpty(form.lastName) &&
    isValidEmail(form.email) &&
    isStrongPassword(form.password);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!canSubmit) {
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await auth.register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/profile", { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Register with your name, email, and a secure password."
      footer={
        <Typography>
          Already registered? <AuthLink to="/login">Sign in</AuthLink>
        </Typography>
      }
    >
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <TextField
          autoComplete="given-name"
          error={submitted && !isNonEmpty(form.firstName)}
          helperText={submitted && !isNonEmpty(form.firstName) ? "Enter your first name." : undefined}
          label="First name"
          onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))}
          required
          value={form.firstName}
        />
        <TextField
          autoComplete="family-name"
          error={submitted && !isNonEmpty(form.lastName)}
          helperText={submitted && !isNonEmpty(form.lastName) ? "Enter your last name." : undefined}
          label="Last name"
          onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))}
          required
          value={form.lastName}
        />
        <TextField
          autoComplete="email"
          error={submitted && Boolean(emailError)}
          helperText={submitted ? emailError : undefined}
          label="Email"
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          required
          type="email"
          value={form.email}
        />
        <PasswordField
          autoComplete="new-password"
          error={submitted && Boolean(passwordError)}
          helperText={submitted ? passwordError : undefined}
          label="Password"
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          required
          value={form.password}
        />
        <Button
          disabled={loading}
          startIcon={<PersonAddIcon />}
          type="submit"
          variant="contained"
        >
          {loading ? "Creating account" : "Create account"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
