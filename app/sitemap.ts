import type { MetadataRoute } from "next";
import { defaultLocale, locales, pathnames, noIndexPaths, type InternalPath } from "@/lib/routes";
import { localeUrl } from "@/seo-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const internalPath of Object.keys(pathnames) as InternalPath[]) {
    // Las rutas noindex (activación, reset de contraseña...) no van al sitemap
    if (noIndexPaths.includes(internalPath)) continue;

    const languages: Record<string, string> = Object.fromEntries(
      locales.map((locale) => [locale, localeUrl(internalPath, locale)]),
    );
    languages["x-default"] = localeUrl(internalPath, defaultLocale);

    for (const locale of locales) {
      entries.push({
        url: localeUrl(internalPath, locale),
        alternates: { languages },
        changeFrequency: internalPath === "/" ? "weekly" : "yearly",
        priority: internalPath === "/" ? 1 : internalPath === "/register" ? 0.8 : 0.3,
      });
    }
  }

  return entries;
}
