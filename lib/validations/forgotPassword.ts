import type { FieldErrors } from "./types";

export function validateForgotPassword(v: { email: string }): FieldErrors<"email"> {
  const errors: FieldErrors<"email"> = {};

  if (!v.email.trim()) errors.email = "REQUIRED";
  else if (!/\S+@\S+\.\S+/.test(v.email)) errors.email = "INVALID";

  return errors;
}
