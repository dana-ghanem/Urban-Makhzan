import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/types/content";
import { getDictionary } from "@/lib/i18n";
import { EmailLinks, WriteToUsButton } from "@/components/contact/WriteToUs";
import LineArt from "@/components/ui/LineArt";

export default function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const sections = ["map", "articles", "publications", "projects", "about"] as const;

  return (
    <footer className="relative overflow-hidden border-t border-paper/10 bg-ink text-paper">
      <LineArt className="pointer-events-none absolute -bottom-10 end-0 hidden h-[85%] w-auto text-paper/[0.05] md:block" />
      <div className="container-um relative grid gap-12 pb-14 pt-16 sm:pt-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-10 w-auto" />
          <p className="eyebrow mt-8 text-paper/50">{t.footer.tagline}</p>
          <span className="accent-rule mt-4" />
          <p className="quote mt-6 max-w-sm text-[1.5rem] text-paper/90">{t.home.quote}</p>
        </div>
        <nav className="md:col-span-3" aria-label={t.footer.explore}>
          <h2 className="eyebrow text-paper/50">{t.footer.explore}</h2>
          <ul className="mt-5 space-y-3">
            {sections.map((s) => (
              <li key={s}>
                <Link href={`/${locale}/${s}`} className="link-underline font-serif text-[1.25rem]">
                  {t.nav[s]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <h2 className="eyebrow text-paper/50">{t.write.title}</h2>
          <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-paper/75">{t.about.contactText}</p>
          <WriteToUsButton className="btn btn-accent mt-6">{t.write.title}</WriteToUsButton>
          <EmailLinks labels={t.write} className="mt-5 text-sm text-paper/60" />
        </div>
      </div>
      <div className="relative border-t border-paper/10">
        <div className="container-um flex flex-wrap justify-between gap-2 py-6 text-xs text-paper/50">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}
          </p>
          <p className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            {locale === "ar" ? "بيروت، لبنان" : "Beirut, Lebanon"}
          </p>
        </div>
      </div>
    </footer>
  );
}
