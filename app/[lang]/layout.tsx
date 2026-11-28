import { notFound } from "next/navigation";
import "./globals.css";
import FooterSection from "@/components/layout/FooterSection";
import type { Metadata, Viewport } from "next";
import BodyIdSetter from "@/components/common/BodyIdSetter";
import { Analytics } from "@vercel/analytics/next";
import { Geist } from "next/font/google";
import HeaderSection from "@/components/layout/HeaderSection";
import { hasLocale, locales } from "@/lib/routes";
import { getDictionary } from "./dictionaries";
import StreamerStatus from "@/components/common/StreamerStatus";
import CookieBanner from "@/components/common/CookieBanner";
import FirefliesEffect from "@/components/common/FirefliesEffect";
import { CookieProvider } from "@/context/CookieContext";
import JsonLd from "@/components/seo/JsonLd";
import { websiteJsonLd } from "@/lib/utils/seo";
import { GOOGLE_SITE_VERIFICATION, OG_IMAGE, SITE_NAME, SITE_URL, THEME_COLOR } from "@/seo-config";

// Valores por defecto de todo el sitio; cada página completa los suyos con buildMetadata()
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    template: `%s | ${SITE_NAME}`,
    default: SITE_NAME,
  },
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE.url],
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  return (
    <html lang={lang} className="overflow-x-hidden">
      <body
        suppressHydrationWarning
        className={`${geistSans.className} antialiased overflow-x-hidden`}
      >
        <JsonLd data={websiteJsonLd()} />
        <CookieProvider locale={lang}>
          <FirefliesEffect
            count={100} // Cuantas luciernagas apareceran
            speed={3} // A que velocidad se mueven
            flicker={true} // Activar parpadeo
            colors={["#A43046", "#FFFFFF"]} // Colores de las luciernagas
            sizeRange={[3, 4]} // Tamaños entre 3px y 8px
            glow={true} // Activar glow
          />
          <Analytics />
          <BodyIdSetter />
          <HeaderSection dict={dict.HeaderNav} locale={lang} />
          <main className="relative z-10">{children}</main>
          <FooterSection dict={dict.FooterSection} locale={lang} />
          <StreamerStatus dict={dict.TwitchPopup} />
          <CookieBanner dict={dict.CookieConsent} />
        </CookieProvider>
      </body>
    </html>
  );
}
