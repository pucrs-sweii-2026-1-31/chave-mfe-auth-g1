import { FormEvent, useMemo, useState } from "react";
import LockResetIcon from "@mui/icons-material/LockReset";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { resetPassword } from "../api/client";
import { isNonEmpty, isStrongPassword, passwordHelpText } from "../auth/validation";
import { AuthLayout, AuthLink } from "../components/AuthLayout";
import { PasswordField } from "../components/PasswordField";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordError = useMemo(() => passwordHelpText(newPassword), [newPassword]);
  const canSubmit = isNonEmpty(token) && isStrongPassword(newPassword);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!canSubmit) {
      return;
    }

    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await resetPassword(token.trim(), newPassword);
      setMessage(response.message);
      setNewPassword("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Password reset failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Set new password"
      subtitle="Paste your reset token and choose a new password."
      footer={
        <Typography>
          Ready? <AuthLink to="/login">Sign in</AuthLink>
        </Typography>
      }
    >
      <Stack component="form" noValidate onSubmit={handleSubmit} spacing={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        {message ? <Alert severity="success">{message}</Alert> : null}
        <TextField
          error={submitted && !isNonEmpty(token)}
          helperText={submitted && !isNonEmpty(token) ? "Enter the reset token." : undefined}
          label="Reset token"
          onChange={(event) => setToken(event.target.value)}
          required
          value={token}
        />
        <PasswordField
          autoComplete="new-password"
          error={submitted && Boolean(passwordError)}
          helperText={submitted ? passwordError : undefined}
          label="New password"
          onChange={(event) => setNewPassword(event.target.value)}
          required
          value={newPassword}
        />
        <Button
          disabled={loading}
          startIcon={<LockResetIcon />}
          type="submit"
          variant="contained"
        >
          {loading ? "Updating password" : "Update password"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
