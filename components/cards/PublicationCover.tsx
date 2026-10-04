import type { Locale, Publication } from "@/types/content";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";

const tones: Record<Publication["tone"], string> = {
  ink: "bg-ink text-paper",
  olive: "bg-olive text-paper",
  rust: "bg-red text-paper",
  sand: "bg-sand text-ink",
};

/**
 * Publication cover. Shows the uploaded cover when there is one; otherwise a
 * typographic cover is generated from the title in the chosen colour.
 */
export function CoverFace({ pub, locale, sizes, className }: { pub: Publication; locale: Locale; sizes: string; className?: string }) {
  const frame = "relative aspect-[3/4] overflow-hidden rounded-e-[3px]";
  if (pub.cover) return <Photo media={pub.cover} locale={locale} sizes={sizes} alt={tr(pub.title, locale)} className={cn(frame, className)} />;

  return (
    <div className={cn(frame, "flex flex-col p-[10%] ps-[14%]", tones[pub.tone], className)}>
      <span className="text-[0.5em] font-medium uppercase tracking-[0.25em] opacity-75" dir="ltr">
        Urban Makhzan
      </span>
      <span className="mt-[8%] h-[2px] w-[18%] bg-current opacity-60" />
      <p className="mt-auto font-serif text-[1.35em] leading-[1.12]">{tr(pub.title, locale)}</p>
      {tr(pub.subtitle, locale) && <p className="mt-2 font-serif text-[0.62em] italic leading-snug opacity-75">{tr(pub.subtitle, locale)}</p>}
      {tr(pub.authors, locale) && <p className="mt-[10%] text-[0.5em] uppercase tracking-[0.18em] opacity-75">{tr(pub.authors, locale)}</p>}
    </div>
  );
}

/** The cover drawn as a closed book: spine shadow, page edges, opening slightly on hover. */
export default function PublicationCover({ pub, locale, sizes, className }: { pub: Publication; locale: Locale; sizes: string; className?: string }) {
  return (
    <div className={cn("book3d", className)}>
      <div className="book3d-inner rounded-e-[3px]">
        <CoverFace pub={pub} locale={locale} sizes={sizes} />
      </div>
    </div>
  );
}
