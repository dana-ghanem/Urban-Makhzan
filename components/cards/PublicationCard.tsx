import Link from "next/link";
import type { Locale, Publication } from "@/types/content";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { DownloadIcon } from "@/components/ui/Icons";
import PublicationCover from "./PublicationCover";

/** A publication on its shelf, drawn as a book, with Download PDF when the file exists. */
export default function PublicationCard({ pub, locale }: { pub: Publication; locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <article className="group relative flex flex-col">
      <div className="relative rounded-[3px] border hairline bg-card px-[18%] pb-[14%] pt-[12%] transition-colors duration-300 group-hover:bg-paper-2">
        <PublicationCover pub={pub} locale={locale} sizes="(min-width: 1024px) 18vw, 40vw" className="text-[clamp(0.75rem,2vw,1rem)]" />
        <span className="absolute inset-x-[10%] bottom-[8%] h-px bg-line-strong" aria-hidden />
      </div>
      {tr(pub.kind, locale) && <p className="eyebrow mt-5 text-muted">{tr(pub.kind, locale)}</p>}
      <h3 className="display mt-2 text-[1.3125rem] sm:text-[1.5rem]">
        <Link href={`/${locale}/publications/${pub.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(pub.title, locale)}
        </Link>
      </h3>
      <p className="mt-1.5 text-sm text-muted">{[tr(pub.authors, locale), pub.published_at ? formatDate(pub.published_at, locale, "month") : ""].filter(Boolean).join(" · ")}</p>
      {pub.pdf && (
        <a href={pub.pdf.url} target="_blank" rel="noreferrer" download className="eyebrow relative z-10 mt-4 inline-flex w-fit items-center gap-2 border-b border-red pb-1 text-ink hover:text-red">
          <DownloadIcon size={14} /> {t.common.download}
        </a>
      )}
    </article>
  );
}
