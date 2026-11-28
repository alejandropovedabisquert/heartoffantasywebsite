import { notFound } from "next/navigation";
import { getDictionary } from "../dictionaries";
import ActivateSection from "@/components/pages/activate/ActivateSection";
import { Metadata } from "next";
import { hasLocale, Locale } from "@/lib/routes";
import { buildMetadata } from "@/lib/utils/seo";
import LocalizedLink from "@/components/ui/LocalizedLink";
import Image from "next/image";
import { usersApi } from "@/lib/api/users";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { metadata } = (await getDictionary(lang)).ActivatePage;
  return buildMetadata({ path: "/activate", lang, ...metadata, noindex: true });
}

export default async function Activate({
  params,
  searchParams,
}: PageProps<"/[lang]/activate">) {
  const { lang } = await params;
  const { token } = await searchParams;
  if (!hasLocale(lang) || typeof token !== "string") notFound();

  // La activación se hace una sola vez, aquí en el servidor
  const status = await usersApi
    .activateUser(token)
    .then((res) => res.status)
    .catch(() => null);
  // 200 → activada, 400 → token caducado/usado (mensaje de error con enlace a soporte),
  // cualquier otra respuesta → 404
  if (status !== 200 && status !== 400) notFound();

  const dict = await getDictionary(lang);

  return (
    <>
      <div className="min-h-75 md:min-h-125 flex items-end justify-center">
        <LocalizedLink
          href="/"
          locale={lang}
          aria-label="Heart of Fantasy Home"
        >
          <Image
            src={"/logo.webp"}
            width={250}
            height={250}
            alt="logo"
            priority={true}
            className="mx-auto my-10 z-1 relative"
          />
        </LocalizedLink>
      </div>
      <ActivateSection dict={dict.ActivatePage} success={status === 200} />
    </>
  );
}
