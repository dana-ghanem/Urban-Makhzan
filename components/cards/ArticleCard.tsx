import Link from "next/link";
import type { Article, Locale } from "@/types/content";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import { ArrowIcon } from "@/components/ui/Icons";

/** Article teaser. The cover is black and white and returns to its own colours on hover. */
export default function ArticleCard({ article, locale, size = "md", className }: { article: Article; locale: Locale; size?: "md" | "lg"; className?: string }) {
  const t = getDictionary(locale);
  const lg = size === "lg";
  const excerpt = tr(article.excerpt, locale);
  return (
    <article className={cn("group relative flex flex-col", lg && "lg:grid lg:grid-cols-12 lg:items-center lg:gap-10", className)}>
      <div className={cn("relative", lg && "lg:col-span-7")}>
        <Photo
          media={article.cover}
          locale={locale}
          aspect={lg ? "aspect-[16/10]" : "aspect-[4/3]"}
          sizes={lg ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
          className="img-zoom bw rounded-[3px]"
        />
        <span className="absolute start-0 top-0 h-[3px] w-10 bg-red transition-all duration-500 group-hover:w-full" aria-hidden />
      </div>
      <div className={cn(lg && "lg:col-span-5")}>
        <p className="eyebrow mt-5 flex flex-wrap items-center gap-x-2.5 text-muted">
          {article.category && <span className="text-ink">{t.labels.category[article.category]}</span>}
          {article.published_at && (
            <>
              {article.category && <span className="size-1 rounded-full bg-red" aria-hidden />}
              <time dateTime={article.published_at}>{formatDate(article.published_at, locale)}</time>
            </>
          )}
        </p>
        <h3 className={cn("display mt-3", lg ? "text-[2rem] sm:text-[2.75rem]" : "text-[1.5rem] sm:text-[1.625rem]")}>
          <Link href={`/${locale}/articles/${article.slug}`} className="link-underline after:absolute after:inset-0">
            {tr(article.title, locale)}
          </Link>
        </h3>
        {excerpt && <p className={cn("mt-3 line-clamp-3 leading-relaxed text-muted", lg ? "max-w-xl text-[1.0625rem]" : "text-[0.9375rem]")}>{excerpt}</p>}
        <p className="mt-5 flex items-center justify-between gap-4 border-t hairline pt-4 text-sm text-muted">
          <span>{tr(article.author, locale)}</span>
          <span className="arrow-circle shrink-0 text-ink">
            <ArrowIcon size={14} className="arrow" />
          </span>
        </p>
      </div>
    </article>
  );
}
