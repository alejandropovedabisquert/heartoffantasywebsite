import type { FieldErrors } from "./types";

type Passwords = { password: string; samePassword: string };

export function validateResetPassword(v: Passwords): FieldErrors<keyof Passwords> {
  const errors: FieldErrors<keyof Passwords> = {};

  if (!v.password) errors.password = "REQUIRED";
  else if (v.password.length < 6) errors.password = "INVALID";

  if (!v.samePassword) errors.samePassword = "REQUIRED";
  else if (v.password !== v.samePassword) errors.samePassword = "INVALID";

  return errors;
}
