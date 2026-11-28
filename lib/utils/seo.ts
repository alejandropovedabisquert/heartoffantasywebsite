import type { Metadata } from 'next';
import { locales, defaultLocale, getLocalizedPath, InternalPath, Locale } from '@/lib/routes';

/**
 * Genera el diccionario de URLs alternativas (hreflang) para una ruta interna específica.
 * @param internalPath La clave de la ruta original (ej. "/", "/privacy-policy")
 * @returns Un objeto con los idiomas como claves y sus URLs traducidas como valores (incluye x-default)
 */
export function getAlternateLanguages(internalPath: InternalPath) {
  const languages: Record<string, string> = {};

  locales.forEach((locale) => {
    languages[locale] = getLocalizedPath(internalPath, locale);
  });

  // x-default apunta a la versión del idioma por defecto
  languages['x-default'] = getLocalizedPath(internalPath, defaultLocale);

  return languages;
}

/**
 * Metadata común de cada página: título, descripción, canonical + hreflang y,
 * opcionalmente, noindex e imagen Open Graph. metadataBase ya viene del layout.
 */
export function buildMetadata({
  path,
  lang,
  title,
  description,
  noindex = false,
  image,
}: {
  path: InternalPath;
  lang: Locale;
  title: string;
  description: string;
  noindex?: boolean;
  image?: string;
}): Metadata {
  const languages = getAlternateLanguages(path);
  return {
    title,
    description,
    alternates: { canonical: languages[lang], languages },
    ...(noindex && { robots: { index: false, follow: true } }),
    // openGraph no se fusiona con el del layout: hay que repetir siteName y type
    ...(image && { openGraph: { siteName: "Heart of Fantasy", type: "website", images: image } }),
  };
}
