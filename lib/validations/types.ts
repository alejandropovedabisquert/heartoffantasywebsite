// Las validaciones devuelven códigos (no textos) para poder usarlas igual
// en el cliente (se traducen con el diccionario) y en las server actions.
export type FieldError = "REQUIRED" | "INVALID";

export type FieldErrors<K extends string> = Partial<Record<K, FieldError>>;

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}

// REQUIRED → requiredError, INVALID → validError
export function fieldErrorText(
  error: FieldError | undefined,
  texts: { requiredError: string; validError: string },
): string | undefined {
  if (!error) return undefined;
  return error === "REQUIRED" ? texts.requiredError : texts.validError;
}
