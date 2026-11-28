import { getLocalizedPath, type InternalPath, type Locale } from "@/lib/routes";

// Configuración SEO central: úsala en vez de escribir URLs o nombres a mano
export const SITE_URL = "https://www.heartoffantasy.com";
export const SITE_NAME = "Heart of Fantasy";
export const THEME_COLOR = "#a43046"; // --color-corporative
export const GOOGLE_SITE_VERIFICATION = "M35Kr9isjr9ui3oxc63rCnGr5v2gcLlqL5PRpba6N8A";

// 1200×630 JPG opaco: el formato que muestran bien todas las redes (WhatsApp, LinkedIn, Discord, X…)
export const OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
} as const;

export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  es: "es_ES",
  ca: "ca_ES",
  ja: "ja_JP",
};

// Perfiles oficiales del juego (footer y JSON-LD `sameAs`)
export const SOCIAL_LINKS = [
  { name: "Twitch", logo: "twitch", url: "https://www.twitch.tv/blacksmith3" },
  { name: "YouTube", logo: "youtube", url: "https://www.youtube.com/@blacksmith94" },
  { name: "Discord", logo: "discord", url: "https://discord.gg/Qmp4aqJcQ8" },
  { name: "Ko-fi", logo: "kofi", url: "https://ko-fi.com/blacksmith3" },
  { name: "itch.io", logo: "itchio", url: "https://blacksmith94.itch.io/heartoffantasy" },
] as const;

/** URL absoluta y codificada (necesario para los slugs en japonés) de una ruta interna. */
export const localeUrl = (path: InternalPath, locale: Locale) =>
  encodeURI(`${SITE_URL}${getLocalizedPath(path, locale)}`).replace(/\/$/, "") || SITE_URL;
