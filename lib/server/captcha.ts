import "server-only";
import { env } from "@/lib/env";

// Sin "use server": solo se llama desde otras server actions, no es un endpoint público
export async function verifyCaptcha(token: string, ip?: string | null): Promise<boolean> {
  if (!token) return false;

  let secret: string;
  try {
    secret = env.turnstileSecret();
  } catch (error) {
    console.error(error);
    return false;
  }

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.append("remoteip", ip);

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body, // fetch pone el Content-Type correcto
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data: { success: boolean } = await res.json();
    return data.success === true;
  } catch (error) {
    console.error(new Error("Error verificando Turnstile", { cause: error }));
    return false;
  }
}
