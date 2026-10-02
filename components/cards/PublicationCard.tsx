import Link from "next/link";
import type { Locale, Publication } from "@/types/content";
import { formatDate, tr } from "@/lib/i18n";
import PublicationCover from "./PublicationCover";

export default function PublicationCard({ pub, locale }: { pub: Publication; locale: Locale }) {
  return (
    <article className="group relative flex flex-col">
      <div className="bg-paper-2 px-[12%] py-[10%] transition-colors group-hover:bg-paper-3">
        <PublicationCover pub={pub} locale={locale} sizes="(min-width: 1024px) 20vw, 45vw" className="text-[clamp(0.8rem,2.2vw,1.05rem)] transition-transform duration-500 group-hover:-translate-y-1" />
      </div>
      {tr(pub.kind, locale) && <p className="eyebrow mt-4 text-olive">{tr(pub.kind, locale)}</p>}
      <h3 className="display mt-2 text-xl sm:text-[1.375rem]">
        <Link href={`/${locale}/publications/${pub.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(pub.title, locale)}
        </Link>
      </h3>
      {tr(pub.authors, locale) && <p className="mt-1.5 text-sm text-muted">{tr(pub.authors, locale)}</p>}
      {pub.published_at && <p className="mt-1 text-xs text-faint">{formatDate(pub.published_at, locale, "month")}</p>}
    </article>
  );
}
