import type { User } from "@/types/user";
import type { FieldErrors } from "./types";

export function validateRegister(v: User): FieldErrors<keyof User> {
  const errors: FieldErrors<keyof User> = {};

  if (!v.username.trim()) errors.username = "REQUIRED";
  else if (/\s/.test(v.username)) errors.username = "INVALID";

  if (!v.email.trim()) errors.email = "REQUIRED";
  else if (!/\S+@\S+\.\S+/.test(v.email)) errors.email = "INVALID";

  if (!v.password) errors.password = "REQUIRED";
  else if (v.password.length < 6) errors.password = "INVALID";

  return errors;
}
