export type PasswordCheck = { label: string; passed: boolean };

// bcrypt ignores everything after 72 bytes.
const MAX_BYTES = 72;

export function passwordChecks(password: string, email: string, name: string): PasswordCheck[] {
  const normalized = password.toLowerCase();
  const personal = [email.split("@")[0], ...name.split(/\s+/)]
    .map((part) => part.toLowerCase())
    .filter((part) => part.length > 2);

  return [
    { label: "At least 8 characters", passed: password.length >= 8 },
    { label: "Upper and lowercase letters", passed: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: "At least one number", passed: /\d/.test(password) },
    { label: "At least one symbol", passed: /[^A-Za-z0-9]/.test(password) },
    {
      label: "Does not include your name or email",
      passed: password.length > 0 && !personal.some((part) => normalized.includes(part)),
    },
  ];
}

/** Why a password can't be used, or null when it is fine. */
export function passwordProblem(password: string, email: string, name: string): string | null {
  if (password.length < 8) return "Use at least 8 characters for your password.";
  if (new TextEncoder().encode(password).length > MAX_BYTES) return "That password is too long.";
  const passed = passwordChecks(password, email, name).filter((check) => check.passed).length;
  return passed >= 4 ? null : "Please choose a stronger password.";
}
