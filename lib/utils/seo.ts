import type { Metadata } from "next";
import { locales, defaultLocale, getLocalizedPath, type InternalPath, type Locale } from "@/lib/routes";
import { OG_IMAGE, SITE_NAME, SITE_URL, SOCIAL_LINKS, localeUrl, ogLocale } from "@/seo-config";

/**
 * URLs alternativas (hreflang) de una ruta interna, incluido x-default.
 * Son relativas: Next las resuelve con el metadataBase del layout.
 */
export function getAlternateLanguages(internalPath: InternalPath) {
  const languages: Record<string, string> = {};
  locales.forEach((locale) => {
    languages[locale] = getLocalizedPath(internalPath, locale);
  });
  languages["x-default"] = getLocalizedPath(internalPath, defaultLocale);
  return languages;
}

/**
 * Metadata completa de una página: canonical, hreflang, Open Graph, Twitter y robots.
 * og:title / og:description y los de Twitter los rellena Next a partir de title/description
 * (con la plantilla "%s | Heart of Fantasy" del layout ya aplicada).
 */
export function buildMetadata({
  path,
  lang,
  title,
  description,
  noindex = false,
}: {
  path: InternalPath;
  lang: Locale;
  title: string;
  description: string;
  noindex?: boolean;
}): Metadata {
  const canonical = getLocalizedPath(path, lang);

  return {
    title,
    description,
    alternates: {
      canonical,
      // Las páginas noindex no necesitan hreflang: no van a aparecer en resultados
      ...(!noindex && { languages: getAlternateLanguages(path) }),
    },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: SITE_NAME,
      locale: ogLocale[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => ogLocale[l]),
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      images: [OG_IMAGE.url],
    },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
  };
}

// ── Datos estructurados (schema.org) ──────────────────────────────────────────

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: [...locales],
  };
}

export function videoGameJsonLd({ lang, description }: { lang: Locale; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: SITE_NAME,
    description,
    url: localeUrl("/", lang),
    image: `${SITE_URL}${OG_IMAGE.url}`,
    inLanguage: lang,
    genre: ["MMORPG", "Survival"],
    gamePlatform: "PC",
    playMode: "MultiPlayer",
    applicationCategory: "Game",
    sameAs: SOCIAL_LINKS.map((s) => s.url),
  };
}
