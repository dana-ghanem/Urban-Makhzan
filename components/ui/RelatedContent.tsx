import type { Locale } from "@/types/content";
import type { Related } from "@/lib/content/repository";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import ArticleCard from "@/components/cards/ArticleCard";
import PublicationCard from "@/components/cards/PublicationCard";
import ProjectCard from "@/components/cards/ProjectCard";
import SiteCard from "@/components/cards/SiteCard";

type Kind = keyof Related;

/**
 * "Related" sections under a record: items linked by hand in the admin first,
 * then items sharing its keywords. Renders nothing when there are none.
 */
export default function RelatedContent({
  locale,
  related,
  show = ["articles", "publications", "projects", "sites"],
  className,
  titleOverrides,
}: {
  locale: Locale;
  related: Related;
  show?: Kind[];
  className?: string;
  /** e.g. "More articles" when the list is a fallback rather than related items */
  titleOverrides?: Partial<Record<Kind, string>>;
}) {
  const t = getDictionary(locale);
  const titles: Record<Kind, string> = {
    sites: t.common.relatedSites,
    articles: t.common.relatedArticles,
    publications: t.common.relatedPublications,
    projects: t.common.relatedProjects,
    ...titleOverrides,
  };
  const groups = show.filter((k) => related[k].length > 0);
  if (!groups.length) return null;

  const grid: Record<Kind, string> = {
    articles: "sm:grid-cols-2 lg:grid-cols-3",
    publications: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
    projects: "md:grid-cols-2 lg:grid-cols-3",
    sites: "grid-cols-2 lg:grid-cols-4",
  };

  return (
    <section className={cn("border-t hairline bg-paper-2/60", className)}>
      <div className="container-um space-y-20 py-16 sm:py-24">
        {groups.map((k) => (
          <div key={k}>
            <p className="eyebrow flex items-center gap-2.5 text-muted">
              <span className="size-1.5 rounded-full bg-red" aria-hidden />
              {t.common.related}
              <span aria-hidden>·</span>
              <span dir="ltr">{related[k].length}</span>
            </p>
            <h2 className="display mt-4 text-[2rem] sm:text-[2.5rem]">{titles[k]}</h2>
            <span className="accent-rule mt-5" />
            <div className={cn("mt-10 grid gap-x-6 gap-y-12 sm:gap-x-8", grid[k])}>
              {k === "articles" && related.articles.map((a) => <ArticleCard key={a.id} article={a} locale={locale} />)}
              {k === "publications" && related.publications.map((p) => <PublicationCard key={p.id} pub={p} locale={locale} />)}
              {k === "projects" && related.projects.map((p) => <ProjectCard key={p.id} project={p} locale={locale} />)}
              {k === "sites" && related.sites.map((s) => <SiteCard key={s.id} site={s} locale={locale} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
