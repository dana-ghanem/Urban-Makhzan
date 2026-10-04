import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getArticles } from "@/lib/content/repository";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import ArticleCard from "@/components/cards/ArticleCard";
import EmptyState from "@/components/ui/EmptyState";

export async function generateMetadata({ params }: PageProps<"/[locale]/articles">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).articles.title } : {};
}

export default async function ArticlesPage({ params, searchParams }: PageProps<"/[locale]/articles">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { category, keyword } = await searchParams;
  const all = await getArticles();
  const categories = [...new Set(all.map((a) => a.category).filter((c) => c !== ""))];
  const active = typeof category === "string" && categories.includes(category as never) ? category : null;
  const kw = typeof keyword === "string" && keyword.trim() ? keyword.trim().toLowerCase() : null;
  const articles = all.filter((a) => (!active || a.category === active) && (!kw || a.keywords.includes(kw)));
  const [lead, ...rest] = articles;

  return (
    <>
      <PageHeader title={t.articles.title} intro={t.articles.intro} alt={{ text: getDictionary(locale === "en" ? "ar" : "en").articles.title, lang: locale === "en" ? "ar" : "en" }} count={all.length} countLabel={t.home.entries} kicker={t.pillars[1].question} />
      <div className="container-um pb-20 pt-10 sm:pb-28 sm:pt-14">
        {categories.length > 1 && (
          <nav className="no-scrollbar -mx-4 mb-10 flex gap-2 overflow-x-auto border-y hairline px-4 py-3 sm:mx-0 sm:px-0">
            {[null, ...categories].map((c) => (
              <Link
                key={c ?? "all"}
                href={c ? `/${locale}/articles?category=${c}` : `/${locale}/articles`}
                className={cn("chip shrink-0 !py-1.5 !px-3", (c ?? null) === active ? "border-ink bg-ink text-paper" : "hover:border-ink")}
                scroll={false}
              >
                {c ? (t.labels.category[c] ?? c) : t.articles.all}
              </Link>
            ))}
          </nav>
        )}

        {kw && (
          <div className="mb-10 flex flex-wrap items-center gap-3">
            <span className="eyebrow text-muted">{t.common.keyword}</span>
            <span className="chip border-ink bg-ink text-paper"># {kw}</span>
            <Link href={`/${locale}/articles`} className="link-underline text-sm text-muted hover:text-ink" scroll={false}>
              {t.common.clearFilters}
            </Link>
          </div>
        )}

        {!lead ? (
          <EmptyState title={t.articles.empty} text={t.articles.emptyText} />
        ) : (
          <>
            <ArticleCard article={lead} locale={locale} size="lg" className="lg:max-w-4xl" />
            {rest.length > 0 && (
              <div className="mt-16 grid gap-x-8 gap-y-14 border-t hairline pt-12 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <ArticleCard key={a.id} article={a} locale={locale} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
