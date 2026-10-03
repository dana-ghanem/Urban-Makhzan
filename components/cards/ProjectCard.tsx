import Link from "next/link";
import type { Locale, Project } from "@/types/content";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";

export default function ProjectCard({ project, locale, className }: { project: Project; locale: Locale; className?: string }) {
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Photo media={project.cover} locale={locale} aspect="aspect-[3/2]" sizes="(min-width: 1024px) 45vw, 100vw" className="img-zoom" />
      <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
        {tr(project.location_text, locale) && <span>{tr(project.location_text, locale)}</span>}
        {project.years && (
          <>
            <span aria-hidden>·</span>
            <span dir="ltr">{project.years}</span>
          </>
        )}
        {tr(project.phase, locale) && (
          <>
            <span aria-hidden>·</span>
            <span>{tr(project.phase, locale)}</span>
          </>
        )}
      </p>
      <h3 className="mt-1.5 text-[1.5rem] font-medium leading-snug tracking-tight sm:text-[1.75rem]">
        <Link href={`/${locale}/projects/${project.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(project.title, locale)}
        </Link>
      </h3>
      {tr(project.summary, locale) && <p className="mt-2 line-clamp-2 max-w-xl text-[0.9375rem] leading-relaxed text-muted">{tr(project.summary, locale)}</p>}
    </article>
  );
}
