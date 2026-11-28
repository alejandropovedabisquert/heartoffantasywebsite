import { getDictionary } from "./dictionaries";
import { locales, type Locale } from "@/lib/routes";
import type { Dictionary } from "@/types/dictionary";
import NotFoundContent from "@/components/pages/not-found/NotFoundContent";

export default async function NotFound() {
  // Solo se envían al cliente los textos de esta página, no el diccionario completo
  const entries = await Promise.all(
    locales.map(async (locale) => [locale, (await getDictionary(locale)).PageNotFound] as const),
  );
  const dicts = Object.fromEntries(entries) as Record<Locale, Dictionary["PageNotFound"]>;

  return <NotFoundContent dicts={dicts} />;
}
