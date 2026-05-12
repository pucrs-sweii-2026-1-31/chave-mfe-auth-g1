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
      setError("Authentication required");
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
      setError(requestError instanceof Error ? requestError.message : "Password change failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Change password"
      subtitle="Update the password for this account."
      footer={
        <Typography>
          <Button component={RouterLink} to="/profile" variant="text">
            Back to account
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
          helperText={submitted && !currentPassword ? "Enter your current password." : undefined}
          label="Current password"
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
          value={currentPassword}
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
          startIcon={<PasswordIcon />}
          type="submit"
          variant="contained"
        >
          {loading ? "Changing password" : "Change password"}
        </Button>
        {message ? (
          <Button onClick={() => navigate("/profile")} variant="outlined">
            Return to account
          </Button>
        ) : null}
      </Stack>
    </AuthLayout>
  );
}
