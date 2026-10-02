import Link from "next/link";
import type { Locale, Project } from "@/types/content";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import { PinIcon } from "@/components/ui/Icons";

export default function ProjectCard({ project, locale, className }: { project: Project; locale: Locale; className?: string }) {
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Photo media={project.cover} locale={locale} aspect="aspect-[3/2]" sizes="(min-width: 1024px) 45vw, 100vw" className="img-zoom" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        {tr(project.location_text, locale) && (
          <span className="inline-flex items-center gap-1.5">
            <PinIcon size={14} />
            {tr(project.location_text, locale)}
          </span>
        )}
        {project.years && <span dir="ltr">{project.years}</span>}
      </div>
      <h3 className="display mt-2 text-2xl sm:text-[1.75rem]">
        <Link href={`/${locale}/projects/${project.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(project.title, locale)}
        </Link>
      </h3>
      {tr(project.summary, locale) && <p className="mt-2.5 line-clamp-3 text-[0.9375rem] leading-relaxed text-muted">{tr(project.summary, locale)}</p>}
      {tr(project.phase, locale) && <p className="eyebrow mt-3 text-olive">{tr(project.phase, locale)}</p>}
    </article>
  );
}
