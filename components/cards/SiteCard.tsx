import Link from "next/link";
import type { Locale, Site } from "@/types/content";
import { getDictionary, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import { ConditionDot } from "@/components/ui/ConditionBadge";

/** A documented place: "lg" for a large feature, "row" for a compact list item, default for grids. */
export default function SiteCard({ site, locale, className, size = "md" }: { site: Site; locale: Locale; className?: string; size?: "md" | "lg" | "row" }) {
  const t = getDictionary(locale);
  const href = `/${locale}/sites/${site.slug}`;
  const meta = (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
      <span>{tr(site.locality, locale)}</span>
      <span aria-hidden>·</span>
      <span>{t.labels.type[site.type] ?? site.type}</span>
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1.5">
        <ConditionDot condition={site.condition} />
        {t.labels.condition[site.condition]}
      </span>
    </p>
  );

  if (size === "row") {
    return (
      <article className={cn("group relative grid grid-cols-[5.5rem_1fr] items-center gap-4", className)}>
        <Photo media={site.cover} locale={locale} aspect="aspect-square" sizes="88px" className="img-zoom" />
        <div className="min-w-0">
          <h3 className="text-[1.0625rem] font-medium leading-snug">
            <Link href={href} className="link-underline after:absolute after:inset-0">
              {tr(site.name, locale)}
            </Link>
          </h3>
          {meta}
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Photo
        media={site.cover}
        locale={locale}
        aspect={size === "lg" ? "aspect-[16/10]" : "aspect-[4/5]"}
        sizes={size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 85vw"}
        className="img-zoom"
      />
      <h3 className={cn("mt-4 font-medium leading-snug tracking-tight", size === "lg" ? "text-[1.6rem] sm:text-[2rem]" : "text-[1.125rem]")}>
        <Link href={href} className="link-underline after:absolute after:inset-0">
          {tr(site.name, locale)}
        </Link>
      </h3>
      {meta}
    </article>
  );
}
