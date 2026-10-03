import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/types/content";
import { getDictionary } from "@/lib/i18n";
import { EmailLinks, WriteToUsButton } from "@/components/contact/WriteToUs";

export default function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const sections = ["map", "articles", "publications", "projects", "about"] as const;

  return (
    <footer className="border-t hairline bg-paper">
      <div className="container-um grid gap-12 py-16 sm:py-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <Image src="/brand/logo-dark.png" alt="Urban Makhzan" width={784} height={332} className="h-9 w-auto" />
          <p className="mt-6 max-w-sm text-[1.375rem] font-medium leading-snug tracking-tight">{t.home.aboutTitle}</p>
        </div>
        <nav className="md:col-span-3" aria-label={t.footer.explore}>
          <h2 className="text-sm text-muted">{t.footer.explore}</h2>
          <ul className="mt-4 space-y-2.5">
            {sections.map((s) => (
              <li key={s}>
                <Link href={`/${locale}/${s}`} className="link-underline text-[0.9375rem]">
                  {t.nav[s]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <h2 className="text-sm text-muted">{t.write.title}</h2>
          <p className="mt-4 max-w-sm text-[0.9375rem] leading-relaxed text-ink-2">{t.about.contactText}</p>
          <WriteToUsButton className="btn btn-dark mt-5">{t.write.title}</WriteToUsButton>
          <EmailLinks labels={t.write} className="mt-5 text-sm text-muted" />
        </div>
      </div>
      <div className="border-t hairline">
        <div className="container-um flex flex-wrap justify-between gap-2 py-6 text-xs text-muted">
          <p>
            © {new Date().getFullYear()} {t.footer.rights}
          </p>
          <p>{locale === "ar" ? "بيروت، لبنان" : "Beirut, Lebanon"}</p>
        </div>
      </div>
    </footer>
  );
}
