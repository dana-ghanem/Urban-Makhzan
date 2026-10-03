import Link from "next/link";
import type { Locale } from "@/types/content";
import type { Related } from "@/lib/content/repository";
import { getDictionary, tr } from "@/lib/i18n";
import Photo from "./Photo";
import { ArrowIcon } from "./Icons";
import { ConditionDot } from "./ConditionBadge";

type Kind = keyof Related;

/**
 * Cross-links between archive records (related_links). Renders nothing when
 * a record has no links yet.
 */
export default function RelatedContent({ locale, related, show = ["sites", "articles", "publications", "projects"] }: { locale: Locale; related: Related; show?: Kind[] }) {
  const t = getDictionary(locale);
  const titles: Record<Kind, string> = {
    sites: t.common.relatedSites,
    articles: t.common.relatedArticles,
    publications: t.common.relatedPublications,
    projects: t.common.relatedProjects,
  };
  const groups = show.filter((k) => related[k].length > 0);
  if (!groups.length) return null;

  return (
    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
      {groups.map((k) => (
        <section key={k}>
          <h2 className="eyebrow border-b hairline pb-3 text-muted">{titles[k]}</h2>
          <ul className="divide-y divide-line">
            {k === "sites" &&
              related.sites.map((s) => (
                <Row key={s.id} href={`/${locale}/sites/${s.slug}`} title={tr(s.name, locale)} sub={tr(s.locality, locale)} media={s.cover} locale={locale} dot={<ConditionDot condition={s.condition} />} />
              ))}
            {k === "articles" &&
              related.articles.map((a) => <Row key={a.id} href={`/${locale}/articles/${a.slug}`} title={tr(a.title, locale)} sub={tr(a.author, locale)} media={a.cover} locale={locale} />)}
            {k === "publications" &&
              related.publications.map((p) => <Row key={p.id} href={`/${locale}/publications/${p.slug}`} title={tr(p.title, locale)} sub={tr(p.authors, locale)} media={p.cover} locale={locale} />)}
            {k === "projects" &&
              related.projects.map((p) => <Row key={p.id} href={`/${locale}/projects/${p.slug}`} title={tr(p.title, locale)} sub={tr(p.location_text, locale)} media={p.cover} locale={locale} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Row({ href, title, sub, media, locale, dot }: { href: string; title: string; sub: string; media: Parameters<typeof Photo>[0]["media"]; locale: Locale; dot?: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="group flex items-center gap-4 py-3.5">
        <Photo media={media} locale={locale} sizes="64px" aspect="aspect-square" className="w-16 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="link-underline block font-serif text-lg leading-snug">{title}</span>
          {sub && (
            <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
              {dot}
              {sub}
            </span>
          )}
        </span>
        <ArrowIcon size={16} className="arrow shrink-0 text-faint group-hover:text-ink" />
      </Link>
    </li>
  );
}
