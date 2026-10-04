import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import PageHeader from "@/components/ui/PageHeader";
import SectionHeader from "@/components/ui/SectionHeader";
import LineArt from "@/components/ui/LineArt";
import { EmailLinks, WriteToUsButton } from "@/components/contact/WriteToUs";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.about } : {};
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader title={t.about.title} intro={t.about.intro} alt={{ text: getDictionary(locale === "en" ? "ar" : "en").about.title, lang: locale === "en" ? "ar" : "en" }} kicker={t.pillars[4].question} />

      <section className="container-um pt-16 sm:pt-24">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            [t.about.vision, t.about.visionText],
            [t.about.mission, t.about.missionText],
          ].map(([title, text]) => (
            <div key={title} className="card relative overflow-hidden p-7 sm:p-10">
              <h2 className="eyebrow flex items-center gap-2.5 text-muted">
                <span className="size-1.5 rounded-full bg-red" aria-hidden />
                {title}
              </h2>
              <p className="display mt-6 text-[1.5rem] sm:text-[1.9rem]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-um pt-24 sm:pt-32">
        <SectionHeader index={t.home.heroKicker} title={t.about.methodology} />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-md border hairline bg-line sm:grid-cols-2 lg:grid-cols-4">
          {t.about.methodSteps.map((s, i) => (
            <li key={s.title} className="bg-card p-7 sm:p-8">
              <p className="num text-[2.75rem] text-red" dir="ltr">
                0{i + 1}
              </p>
              <p className="display mt-6 text-[1.75rem]">{s.title}</p>
              <span className="accent-rule mt-4 !w-6" />
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="write" className="container-um scroll-mt-24 py-24 sm:py-32">
        <div className="relative grid gap-10 overflow-hidden rounded-md bg-ink px-6 py-14 text-paper sm:px-14 sm:py-20 md:grid-cols-12 md:items-end">
          <LineArt className="pointer-events-none absolute -bottom-8 end-0 h-[110%] w-auto text-paper/[0.07]" />
          <div className="relative md:col-span-8">
            <p className="eyebrow text-paper/50">{t.footer.tagline}</p>
            <h2 className="display mt-5 text-[2.25rem] sm:text-[3.25rem]">{t.write.title}</h2>
            <span className="accent-rule mt-5" />
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-paper/75">{t.write.intro}</p>
            <WriteToUsButton className="btn btn-accent mt-8">{t.write.title}</WriteToUsButton>
          </div>
          <div className="relative text-sm text-paper/60 md:col-span-4">
            <p className="mb-2">{t.write.emailUs}</p>
            <EmailLinks labels={t.write} className="text-paper/85" />
          </div>
        </div>
      </section>
    </>
  );
}
