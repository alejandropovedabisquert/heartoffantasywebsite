import "server-only";
import { env } from "@/lib/env";

// Cliente del backend: solo se ejecuta en el servidor (server actions y páginas).
// La URL ya no es NEXT_PUBLIC_ y cada petición lleva la cabecera interna, de modo que
// el backend puede rechazar cualquier llamada que no venga de esta web.
export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<{ status: number; data: T | null }> {
  const internalKey = env.apiInternalKey();

  const response = await fetch(`${env.apiUrl()}${endpoint}`, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(internalKey && { "X-Internal-Key": internalKey }),
      ...options?.headers,
    },
  });

  const text = await response.text();
  let data: T | null = null;
  try {
    data = text ? (JSON.parse(text) as T) : null;
  } catch {
    // Respuesta no JSON (p. ej. un 502 en HTML): conservamos el status real
  }
  return { status: response.status, data };
}
