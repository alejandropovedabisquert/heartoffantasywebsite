import { describe, it, expect } from "vitest";
import { resolveRoute } from "@/lib/resolveRoute";

const redirect = (to: string, permanent = true) => ({ type: "redirect", to, permanent });
const rewrite = (to: string) => ({ type: "rewrite", to });

describe("resolveRoute: URLs canónicas → rewrite interno", () => {
  it("home en inglés", () => expect(resolveRoute("/")).toEqual(rewrite("/en")));
  it("home en español", () => expect(resolveRoute("/es")).toEqual(rewrite("/es")));
  it("slug traducido", () => expect(resolveRoute("/es/registro")).toEqual(rewrite("/es/register")));
  it("slug japonés codificado", () =>
    expect(resolveRoute("/ja/%E7%99%BB%E9%8C%B2")).toEqual(rewrite("/ja/register")));
  it("ruta desconocida llega a la página 404", () =>
    expect(resolveRoute("/no-existe")).toEqual(rewrite("/en/no-existe")));
});

describe("resolveRoute: una sola redirección 308 a la URL final", () => {
  it("/en → /", () => expect(resolveRoute("/en")).toEqual(redirect("/")));
  it("/en/ → / (antes eran dos saltos)", () => expect(resolveRoute("/en/")).toEqual(redirect("/")));
  it("/en/register → /register", () => expect(resolveRoute("/en/register")).toEqual(redirect("/register")));
  it("barra final", () => expect(resolveRoute("/es/registro/")).toEqual(redirect("/es/registro")));
  it("slug interno + barra final en un salto", () =>
    expect(resolveRoute("/es/privacy-policy/")).toEqual(redirect("/es/politica-privacidad")));
  it("barras duplicadas", () => expect(resolveRoute("/es//registro")).toEqual(redirect("/es/registro")));
  it("prefijo en mayúsculas", () => expect(resolveRoute("/ES/registro")).toEqual(redirect("/es/registro")));
});

describe("resolveRoute: cookie de idioma (307)", () => {
  it("traduce el slug al idioma de la cookie", () =>
    expect(resolveRoute("/ca/registre", "es")).toEqual(redirect("/es/registro", false)));
  it("cookie del idioma por defecto quita el prefijo", () =>
    expect(resolveRoute("/es/registro", "en")).toEqual(redirect("/register", false)));
  it("misma cookie que la URL → sin redirección", () =>
    expect(resolveRoute("/es/registro", "es")).toEqual(rewrite("/es/register")));
  it("cookie inválida se ignora", () => expect(resolveRoute("/es", "xx")).toEqual(rewrite("/es")));
});
