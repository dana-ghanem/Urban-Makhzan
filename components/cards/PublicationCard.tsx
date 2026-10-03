import Link from "next/link";
import type { Locale, Publication } from "@/types/content";
import { formatDate, tr } from "@/lib/i18n";
import PublicationCover from "./PublicationCover";

export default function PublicationCard({ pub, locale }: { pub: Publication; locale: Locale }) {
  return (
    <article className="group relative flex flex-col">
      <div className="bg-paper-2 px-[14%] py-[12%] transition-colors duration-300 group-hover:bg-paper-3">
        <PublicationCover pub={pub} locale={locale} sizes="(min-width: 1024px) 20vw, 45vw" className="text-[clamp(0.8rem,2.2vw,1.05rem)] transition-transform duration-500 group-hover:-translate-y-1" />
      </div>
      <h3 className="mt-4 text-[1.125rem] font-medium leading-snug tracking-tight">
        <Link href={`/${locale}/publications/${pub.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(pub.title, locale)}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted">
        {[tr(pub.authors, locale), pub.published_at ? formatDate(pub.published_at, locale, "month") : ""].filter(Boolean).join(" · ")}
      </p>
    </article>
  );
}
