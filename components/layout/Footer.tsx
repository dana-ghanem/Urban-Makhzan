import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/types/content";
import { getDictionary } from "@/lib/i18n";

export default function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const sections = ["map", "articles", "publications", "projects", "about"] as const;

  return (
    <footer className="bg-ink text-paper">
      <div className="container-um grid gap-10 py-12 sm:py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-11 w-auto" />
          <p className="eyebrow mt-6 text-paper/55">{t.footer.tagline}</p>
          <p className="mt-4 max-w-sm font-serif text-xl leading-snug text-paper/85">{t.home.quote}</p>
        </div>
        <div>
          <h2 className="eyebrow text-paper/45">{t.footer.explore}</h2>
          <ul className="mt-4 space-y-2.5">
            {sections.map((s) => (
              <li key={s}>
                <Link href={`/${locale}/${s}`} className="link-underline text-paper/85 hover:text-paper">
                  {t.nav[s]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="eyebrow text-paper/45">{t.footer.contact}</h2>
          <ul className="mt-4 space-y-2.5 text-paper/85">
            <li>
              <a href="mailto:urbanmakhzan@gmail.com" className="link-underline">
                urbanmakhzan@gmail.com
              </a>
            </li>
            <li>{locale === "ar" ? "بيروت، لبنان" : "Beirut, Lebanon"}</li>
            <li>
              <Link href={`/${locale}/about#contact`} className="link-underline">
                {t.about.contact}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="container-um flex flex-col gap-2 py-5 text-xs text-paper/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}
          </p>
          <p className="max-w-xl md:text-end">{t.footer.credits}</p>
        </div>
      </div>
    </footer>
  );
}
