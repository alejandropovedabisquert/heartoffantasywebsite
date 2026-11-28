"use server";

import { headers } from "next/headers";
import { verifyCaptcha } from "@/lib/server/captcha";
import { usersApi, type ApiResponse } from "@/lib/api/users";
import { validateRegister } from "@/lib/validations/register";
import { validateForgotPassword } from "@/lib/validations/forgotPassword";
import { validateResetPassword } from "@/lib/validations/resetPassword";
import { hasErrors } from "@/lib/validations/types";
import type { ActionResult, ErrorCode } from "@/types/actions";

const KNOWN_CODES: ErrorCode[] = ["INVALID_INPUT", "INVALID_CAPTCHA", "USERNAME_EXISTS", "EMAIL_EXISTS"];

// El backend todavía responde con textos. Los traducimos a códigos estables aquí,
// en un único sitio, para que la interfaz nunca dependa del texto exacto.
const BACKEND_MESSAGES: Record<string, ErrorCode> = {
  "username already exists.": "USERNAME_EXISTS",
  "email already exists.": "EMAIL_EXISTS",
};

function toErrorCode(data: ApiResponse | null): ErrorCode {
  if (data?.code && KNOWN_CODES.includes(data.code as ErrorCode)) return data.code as ErrorCode;
  const message = data?.message?.trim().toLowerCase();
  return (message && BACKEND_MESSAGES[message]) || "UNKNOWN";
}

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "");
}

async function getClientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
}

async function checkCaptcha(formData: FormData): Promise<boolean> {
  // Turnstile inserta este input oculto automáticamente dentro del <form>
  return verifyCaptcha(field(formData, "cf-turnstile-response"), await getClientIp());
}

async function callApi(request: () => ReturnType<typeof usersApi.register>): Promise<ActionResult> {
  try {
    const res = await request();
    if (res.status === 200) return { success: true };
    return { success: false, code: toErrorCode(res.data) };
  } catch (error) {
    console.error(new Error("Error llamando al backend", { cause: error }));
    return { success: false, code: "UNKNOWN" };
  }
}

export async function registerAction(formData: FormData): Promise<ActionResult> {
  const values = {
    username: field(formData, "username").trim(),
    email: field(formData, "email").trim(),
    password: field(formData, "password"),
  };

  // Nunca confiar en la validación del cliente
  if (hasErrors(validateRegister(values))) return { success: false, code: "INVALID_INPUT" };
  if (!(await checkCaptcha(formData))) return { success: false, code: "INVALID_CAPTCHA" };

  return callApi(() => usersApi.register(values.username, values.email, values.password));
}

export async function forgotPasswordAction(formData: FormData): Promise<ActionResult> {
  const email = field(formData, "email").trim();

  if (hasErrors(validateForgotPassword({ email }))) return { success: false, code: "INVALID_INPUT" };
  if (!(await checkCaptcha(formData))) return { success: false, code: "INVALID_CAPTCHA" };

  return callApi(() => usersApi.forgotPasswordUser(email));
}

export async function resetPasswordAction(formData: FormData): Promise<ActionResult> {
  const password = field(formData, "password");
  const samePassword = field(formData, "samePassword");
  const token = field(formData, "token");

  if (!token || hasErrors(validateResetPassword({ password, samePassword }))) {
    return { success: false, code: "INVALID_INPUT" };
  }
  if (!(await checkCaptcha(formData))) return { success: false, code: "INVALID_CAPTCHA" };

  return callApi(() => usersApi.resetPasswordUser(password, token));
}
