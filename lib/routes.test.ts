import { describe, it, expect } from "vitest";
import { getInternalPath, getLocalizedPath, parsePathname } from "@/lib/routes";

describe("getLocalizedPath", () => {
  it("inglés sin prefijo", () => expect(getLocalizedPath("/register", "en")).toBe("/register"));
  it("home en inglés", () => expect(getLocalizedPath("/", "en")).toBe("/"));
  it("home sin barra final", () => expect(getLocalizedPath("/", "es")).toBe("/es"));
  it("slug traducido", () =>
    expect(getLocalizedPath("/privacy-policy", "es")).toBe("/es/politica-privacidad"));
  it("slug japonés", () => expect(getLocalizedPath("/register", "ja")).toBe("/ja/登録"));
});

describe("getInternalPath", () => {
  it("traduce el slug público a la ruta interna", () =>
    expect(getInternalPath("/registre", "ca")).toBe("/register"));
  it("devuelve null si no existe", () => expect(getInternalPath("/nope", "es")).toBeNull());
});

describe("parsePathname", () => {
  it("resuelve slugs en japonés codificados", () =>
    expect(parsePathname("/ja/%E7%99%BB%E9%8C%B2").internalPath).toBe("/register"));

  it("sin prefijo usa el idioma por defecto", () =>
    expect(parsePathname("/register")).toMatchObject({
      locale: "en",
      hasLocalePrefix: false,
      path: "/register",
      internalPath: "/register",
    }));

  it("quita la barra final", () =>
    expect(parsePathname("/es/registro/")).toMatchObject({ locale: "es", path: "/registro", internalPath: "/register" }));

  it("home con prefijo", () =>
    expect(parsePathname("/es")).toMatchObject({ locale: "es", path: "/", internalPath: "/" }));

  it("ruta desconocida", () =>
    expect(parsePathname("/es/no-existe")).toMatchObject({ path: "/no-existe", internalPath: null }));

  it("slug interno en un idioma traducido no es una ruta interna de ese idioma", () =>
    expect(parsePathname("/es/privacy-policy").internalPath).toBeNull());

  it("no rompe con URIs mal formadas", () =>
    expect(() => parsePathname("/es/%E0%A4%A")).not.toThrow());
});
