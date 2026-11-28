import { describe, it, expect } from "vitest";
import { validateRegister } from "./register";
import { validateForgotPassword } from "./forgotPassword";
import { validateResetPassword } from "./resetPassword";
import { fieldErrorText, hasErrors } from "./types";

describe("validateRegister", () => {
  it("datos válidos", () =>
    expect(validateRegister({ username: "hero", email: "a@b.co", password: "123456" })).toEqual({}));

  it("campos vacíos → REQUIRED", () =>
    expect(validateRegister({ username: " ", email: "", password: "" })).toEqual({
      username: "REQUIRED",
      email: "REQUIRED",
      password: "REQUIRED",
    }));

  it("valores incorrectos → INVALID", () =>
    expect(validateRegister({ username: "a b", email: "nope", password: "123" })).toEqual({
      username: "INVALID",
      email: "INVALID",
      password: "INVALID",
    }));
});

describe("validateForgotPassword", () => {
  it("email válido", () => expect(validateForgotPassword({ email: "a@b.co" })).toEqual({}));
  it("email inválido", () => expect(validateForgotPassword({ email: "a@b" })).toEqual({ email: "INVALID" }));
});

describe("validateResetPassword", () => {
  it("contraseñas iguales", () =>
    expect(validateResetPassword({ password: "123456", samePassword: "123456" })).toEqual({}));
  it("no coinciden", () =>
    expect(validateResetPassword({ password: "123456", samePassword: "654321" })).toEqual({
      samePassword: "INVALID",
    }));
  it("demasiado corta", () =>
    expect(validateResetPassword({ password: "1", samePassword: "1" })).toEqual({ password: "INVALID" }));
});

describe("helpers", () => {
  it("hasErrors ignora campos limpiados (undefined)", () => {
    expect(hasErrors({ email: undefined })).toBe(false);
    expect(hasErrors({ email: "REQUIRED" })).toBe(true);
  });

  it("fieldErrorText elige el texto según el código", () => {
    const texts = { requiredError: "req", validError: "bad" };
    expect(fieldErrorText("REQUIRED", texts)).toBe("req");
    expect(fieldErrorText("INVALID", texts)).toBe("bad");
    expect(fieldErrorText(undefined, texts)).toBeUndefined();
  });
});
