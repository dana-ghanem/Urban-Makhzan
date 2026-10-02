import Link from "next/link";
import type { Locale, Site } from "@/types/content";
import { getDictionary, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import { ConditionDot } from "@/components/ui/ConditionBadge";

export default function SiteCard({ site, locale, className }: { site: Site; locale: Locale; className?: string }) {
  const t = getDictionary(locale);
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative">
        <Photo media={site.cover} locale={locale} aspect="aspect-[4/5]" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 80vw" className="img-zoom" />
        <span className="absolute start-3 top-3 bg-paper/90 px-2 py-1 font-mono text-[0.6875rem] tracking-wider text-ink" dir="ltr">
          {site.um_id}
        </span>
      </div>
      <p className="eyebrow mt-4 text-olive">{t.labels.type[site.type] ?? site.type}</p>
      <h3 className="display mt-2 text-xl sm:text-[1.375rem]">
        <Link href={`/${locale}/sites/${site.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(site.name, locale)}
        </Link>
      </h3>
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted">
        {tr(site.locality, locale)}
        <span className="text-line-strong">·</span>
        <span className="inline-flex items-center gap-1.5">
          <ConditionDot condition={site.condition} />
          {t.labels.condition[site.condition]}
        </span>
      </p>
    </article>
  );
}
