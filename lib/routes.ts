export const locales = ["en", "es", "ca", "ja"] as const;
export const defaultLocale = "en";

// Mapeamos la ruta interna hacia sus traducciones públicas
export const pathnames = {
  "/": {
    en: "/",
    es: "/",
    ca: "/",
    ja: "/",
  },
  "/privacy-policy": {
    en: "/privacy-policy",
    es: "/politica-privacidad",
    ca: "/politica-privacitat",
    ja: "/プライバシーポリシー",
  },
  "/register": {
    en: "/register",
    es: "/registro",
    ca: "/registre",
    ja: "/登録",
  },
  "/activate": {
    en: "/activate",
    es: "/activate",
    ca: "/activate",
    ja: "/activate",
  },
  "/forgot-password": {
    en: "/forgot-password",
    es: "/forgot-password",
    ca: "/forgot-password",
    ja: "/forgot-password",
  },
  "/reset-password": {
    en: "/reset-password",
    es: "/reset-password",
    ca: "/reset-password",
    ja: "/reset-password",
  },
  "/cookies": {
    en: "/cookies",
    es: "/cookies",
    ca: "/cookies",
    ja: "/cookies",
  }
} as const;

export type Locale = (typeof locales)[number]

export type InternalPath = keyof typeof pathnames;

// Rutas que no deben indexarse (noindex) ni aparecer en el sitemap
export const noIndexPaths: InternalPath[] = ["/activate", "/forgot-password", "/reset-password"];

export function isInternalPath(path: string): path is InternalPath {
  return Object.prototype.hasOwnProperty.call(pathnames, path);
}

// Devuelve la URL pública final de una ruta interna (sin prefijo para el idioma por defecto
// y sin barra final), para que enlaces, hreflang y sitemap apunten siempre a la URL definitiva
export function getLocalizedPath(internalPath: InternalPath, locale: Locale): string {
  const translatedSlug = pathnames[internalPath][locale];
  const prefix = locale === defaultLocale ? "" : `/${locale}`;

  let path = `${prefix}${translatedSlug}`.replace(/\/+/g, "/");
  if (path !== "/" && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path || "/";
}

export function hasLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

// Función inversa para el Middleware:
// Dado un locale y un pathname público (ej. '/nosotros'), devuelve la ruta interna ('/about')
export function getInternalPath(
  publicPath: string,
  locale: string,
): string | null {
  for (const [internalPath, translations] of Object.entries(pathnames)) {
    if (translations[locale as keyof typeof translations] === publicPath) {
      return internalPath;
    }
  }
  return null;
}

// Descompone un pathname público en locale + ruta sin locale (sin barra final ni
// barras duplicadas) y, si existe, la ruta interna equivalente. El prefijo de idioma
// se acepta en cualquier capitalización (/ES → es). Lo comparten proxy, enlaces y componentes.
export function parsePathname(pathname: string) {
  let decoded = pathname;
  try {
    decoded = decodeURI(pathname); // /%E7%99%BB%E9%8C%B2 → /登録
  } catch {
    // URI mal formada: trabajamos con el valor original
  }

  const segments = decoded.replace(/\/{2,}/g, "/").split("/");
  const maybeLocale = (segments[1] ?? "").toLowerCase();
  const hasLocalePrefix = hasLocale(maybeLocale);
  const locale: Locale = hasLocalePrefix ? maybeLocale : defaultLocale;

  let path = `/${segments.slice(hasLocalePrefix ? 2 : 1).join("/")}`;
  if (path !== "/" && path.endsWith("/")) path = path.slice(0, -1);

  const internalPath = getInternalPath(path, locale);

  return {
    decoded,
    locale,
    hasLocalePrefix,
    path,
    internalPath: internalPath && isInternalPath(internalPath) ? internalPath : null,
  };
}
