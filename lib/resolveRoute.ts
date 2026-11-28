import {
  defaultLocale,
  getLocalizedPath,
  hasLocale,
  isInternalPath,
  parsePathname,
} from "@/lib/routes";

export type RouteDecision =
  | { type: "redirect"; to: string; permanent: boolean }
  | { type: "rewrite"; to: string };

const withLocalePrefix = (locale: string, path: string) =>
  `${locale === defaultLocale ? "" : `/${locale}`}${path}`.replace(/\/+/g, "/").replace(/(.)\/$/, "$1");

/**
 * Decide qué hacer con una petición (sin query string). Es una función pura para
 * poder testearla; proxy.ts solo la traduce a NextResponse.
 *
 * 1. Cookie de idioma distinta del idioma de la URL → 307 al mismo contenido en ese idioma.
 * 2. URL no canónica (/en/…, slug interno en otro idioma, barra final, // o
 *    mayúsculas en el prefijo) → un único 308 a la URL final.
 * 3. Slug público → rewrite a la ruta interna /[lang]/….
 */
export function resolveRoute(pathname: string, cookieLocale?: string): RouteDecision {
  const { decoded, locale, path, internalPath } = parsePathname(pathname);

  if (cookieLocale && hasLocale(cookieLocale) && cookieLocale !== locale) {
    const to = internalPath ? getLocalizedPath(internalPath, cookieLocale) : withLocalePrefix(cookieLocale, path);
    return { type: "redirect", to, permanent: false };
  }

  // URL pública definitiva para esta petición
  const canonical = internalPath
    ? getLocalizedPath(internalPath, locale)
    : isInternalPath(path)
      ? getLocalizedPath(path, locale) // /es/privacy-policy → /es/politica-privacidad
      : withLocalePrefix(locale, path);

  if (canonical !== decoded) {
    return { type: "redirect", to: canonical, permanent: true };
  }

  return { type: "rewrite", to: `/${locale}${internalPath ?? path}`.replace(/(.)\/$/, "$1") };
}
