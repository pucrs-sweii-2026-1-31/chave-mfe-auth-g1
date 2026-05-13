export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
}

export function passwordHelpText(password: string): string | undefined {
  if (!password || isStrongPassword(password)) {
    return undefined;
  }

  return "Use pelo menos 8 caracteres com letra maiúscula, minúscula e número.";
}

export function emailHelpText(email: string): string | undefined {
  if (!email || isValidEmail(email)) {
    return undefined;
  }

  return "Informe um e-mail válido.";
}
