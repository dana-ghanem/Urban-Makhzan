import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getProjects } from "@/lib/content/repository";
import PageHeader from "@/components/ui/PageHeader";
import ProjectCard from "@/components/cards/ProjectCard";
import EmptyState from "@/components/ui/EmptyState";

export async function generateMetadata({ params }: PageProps<"/[locale]/projects">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).projects.title } : {};
}

export default async function ProjectsPage({ params }: PageProps<"/[locale]/projects">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const projects = await getProjects();

  return (
    <>
      <PageHeader title={t.projects.title} intro={t.projects.intro} alt={{ text: getDictionary(locale === "en" ? "ar" : "en").projects.title, lang: locale === "en" ? "ar" : "en" }} count={projects.length} countLabel={t.home.entries} kicker={t.pillars[3].question} />
      <div className="container-um pb-20 pt-10 sm:pb-28 sm:pt-14">
        {projects.length === 0 ? (
          <EmptyState title={t.projects.empty} text={t.projects.emptyText} />
        ) : (
          <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
