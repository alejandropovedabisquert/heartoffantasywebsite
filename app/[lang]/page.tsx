import BannerGodotSection from "@/components/pages/home/BannerGodotSection";
import FeaturesSection from "@/components/pages/home/FeaturesSection";
import GallerySection from "@/components/pages/home/GallerySection";
import HistorySection from "@/components/pages/home/HistorySection";
import SliderSection from "@/components/pages/home/SliderSection";
import VideosSection from "@/components/pages/home/VideosSection";
import clsx from "clsx";
import { notFound } from "next/navigation";
import { getDictionary } from "./dictionaries";
import { hasLocale, Locale } from "@/lib/routes";
import { Metadata } from "next";
import { buildMetadata, videoGameJsonLd } from "@/lib/utils/seo";
import JsonLd from "@/components/seo/JsonLd";
import TeamSection from "@/components/pages/home/TeamSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const { title, description } = (await getDictionary(lang)).Metadata;
  return buildMetadata({ path: "/", lang, title, description });
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const gradientStyles = clsx(
    "before:bg-linear-to-b before:absolute before:top-0 before:h-screen before:max-h-[600px] before:w-full before:from-black before:to-transparent"
  );
  const { lang } = await params
 
  if (!hasLocale(lang)) notFound()
 
  const dict = await getDictionary(lang)
  return (
    <>
      <JsonLd data={videoGameJsonLd({ lang, description: dict.Metadata.description })} />
      <SliderSection/>
      <div className={`relative overflow-hidden ${gradientStyles}`}>
        <div className="container mx-auto px-4 pt-24 overflow-hidden relative z-20">
          <HistorySection dict={dict.HistorySection}/>
          <GallerySection dict={dict.GallerySection}/>
          <FeaturesSection dict={dict.FeaturesSection}/>
          <TeamSection dict={dict.TeamSection}/>
        </div>
        <div className="relative overflow-hidden">
          <BannerGodotSection dict={dict.BannerGodotSection}/>
        </div>
        <div className="container mx-auto px-4 overflow-hidden relative z-20">
          <VideosSection dict={dict.VideosSection}/>
        </div>
      </div>
    </>
  );
}
