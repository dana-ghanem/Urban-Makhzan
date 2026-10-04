import Link from "next/link";
import type { Locale, Project } from "@/types/content";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import { ArrowIcon } from "@/components/ui/Icons";

export default function ProjectCard({ project, locale, className }: { project: Project; locale: Locale; className?: string }) {
  const meta = [tr(project.location_text, locale), project.years, tr(project.phase, locale)].filter(Boolean);
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative">
        <Photo media={project.cover} locale={locale} aspect="aspect-[3/2]" sizes="(min-width: 1024px) 45vw, 100vw" className="img-zoom bw rounded-[3px]" />
        <span className="absolute start-0 top-0 h-[3px] w-10 bg-red transition-all duration-500 group-hover:w-full" aria-hidden />
      </div>
      {meta.length > 0 && (
        <p className="eyebrow mt-5 flex flex-wrap items-center gap-x-2.5 text-muted">
          {meta.map((m, i) => (
            <span key={i} className="flex items-center gap-2.5">
              {i > 0 && <span className="size-1 rounded-full bg-red" aria-hidden />}
              <span dir={m === project.years ? "ltr" : undefined}>{m}</span>
            </span>
          ))}
        </p>
      )}
      <div className="mt-3 flex items-start justify-between gap-6">
        <h3 className="display text-[1.75rem] sm:text-[2.125rem]">
          <Link href={`/${locale}/projects/${project.slug}`} className="link-underline after:absolute after:inset-0">
            {tr(project.title, locale)}
          </Link>
        </h3>
        <span className="arrow-circle mt-2 shrink-0">
          <ArrowIcon size={14} className="arrow" />
        </span>
      </div>
      {tr(project.summary, locale) && <p className="mt-3 line-clamp-2 max-w-xl text-[0.9375rem] leading-relaxed text-muted">{tr(project.summary, locale)}</p>}
    </article>
  );
}
