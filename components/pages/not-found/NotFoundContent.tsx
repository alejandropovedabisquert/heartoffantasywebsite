"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { parsePathname, type Locale } from "@/lib/routes";
import LocalizedLink from "@/components/ui/LocalizedLink";
import type { Dictionary } from "@/types/dictionary";

// El idioma se deduce de la URL en el cliente para que la página 404 no tenga que
// leer cabeceras en el servidor (eso volvía dinámicas todas las rutas).
export default function NotFoundContent({
  dicts,
}: {
  dicts: Record<Locale, Dictionary["PageNotFound"]>;
}) {
  const { locale } = parsePathname(usePathname());
  const dict = dicts[locale];

  return (
    <div id="bodyNotFound">
      <Image
        src={"/logo.webp"}
        width={250}
        height={250}
        alt="Heart of Fantasy"
        priority={true}
        className="mx-auto my-10 z-1 relative"
      />
      <h1>{dict.title}</h1>
      <LocalizedLink locale={locale} href="/">
        {dict.backButton}
      </LocalizedLink>
    </div>
  );
}
