import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/types/dictionary";
import LocalizedLink from "../ui/LocalizedLink";
import { Locale } from "@/lib/routes";
import { SOCIAL_LINKS } from "@/seo-config";


export default function FooterSection({
  dict,
  locale
}: {
  dict: Dictionary["FooterSection"],
  locale: Locale
}) {
    const date = new Date();
    const year = date.getFullYear();
    return (
        <footer className="container">
            <div className="py-8 flex flex-wrap gap-8 justify-center items-center">
                {
                    SOCIAL_LINKS.map((media) =>(
                        <div key={media.logo}>
                            <Link href={media.url} target="_blank" rel="noopener noreferrer">
                                <Image src={`/rrss_svg/${media.logo}.svg`} className="w-10 h-10 transition-all duration-300 hover:animate-wiggle" alt={media.name} width={40} height={40} unoptimized={true}/>
                            </Link>
                        </div>
                    ))
                }
            </div>
            <hr />
            <div className="flex flex-wrap justify-between">
                <div className="py-8">
                    <p>
                        {dict.gameName} {year} {dict.copyright}
                    </p>
                </div>
                <div className="py-8 flex flex-wrap gap-4">
                    {
                        dict.legalNav.map((item, index) => (
                            <LocalizedLink key={index} href={item.link} locale={locale}>{item.text}</LocalizedLink>
                        ))
                    }
                </div>
            </div>
        </footer>
    );
}
