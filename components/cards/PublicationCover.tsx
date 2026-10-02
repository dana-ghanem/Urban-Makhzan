import type { Locale, Publication } from "@/types/content";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";

const tones: Record<Publication["tone"], string> = {
  ink: "bg-ink text-paper",
  olive: "bg-olive text-paper",
  rust: "bg-rust text-paper",
  sand: "bg-sand text-ink",
};

/**
 * Publication cover. Shows the uploaded cover when there is one; otherwise a
 * typographic cover is generated from the title in the chosen colour.
 */
export default function PublicationCover({ pub, locale, sizes, className }: { pub: Publication; locale: Locale; sizes: string; className?: string }) {
  const frame = "relative aspect-[3/4] overflow-hidden shadow-[0_1px_0_rgb(0_0_0/0.08),0_18px_30px_-18px_rgb(30_33_36/0.5)]";
  if (pub.cover) return <Photo media={pub.cover} locale={locale} sizes={sizes} alt={tr(pub.title, locale)} className={cn(frame, className)} />;

  return (
    <div className={cn(frame, "flex flex-col p-[9%]", tones[pub.tone], className)}>
      <span className="text-[0.55em] font-semibold uppercase tracking-[0.2em] opacity-75" dir="ltr">
        Urban Makhzan
      </span>
      <p className="mt-auto font-serif text-[1.35em] leading-[1.12]">{tr(pub.title, locale)}</p>
      {tr(pub.subtitle, locale) && <p className="mt-2 text-[0.62em] leading-snug opacity-75">{tr(pub.subtitle, locale)}</p>}
      <span className="mt-[12%] h-px w-1/3 bg-current opacity-40" />
      {tr(pub.authors, locale) && <p className="mt-2 text-[0.58em] opacity-75">{tr(pub.authors, locale)}</p>}
    </div>
  );
}
