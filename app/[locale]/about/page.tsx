import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import PageHeader from "@/components/ui/PageHeader";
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
      <PageHeader title={t.about.title} intro={t.about.intro} alt={{ text: getDictionary(locale === "en" ? "ar" : "en").about.title, lang: locale === "en" ? "ar" : "en" }} />

      <section className="container-um">
        <div className="grid gap-12 border-t hairline pt-6 md:grid-cols-2">
          {[
            [t.about.vision, t.about.visionText],
            [t.about.mission, t.about.missionText],
          ].map(([title, text]) => (
            <div key={title}>
              <h2 className="text-sm text-muted">{title}</h2>
              <p className="display mt-4 text-[1.6rem] sm:text-[2.1rem]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-um pt-24 sm:pt-32">
        <div className="grid gap-10 border-t hairline pt-6 md:grid-cols-12">
          <h2 className="text-sm text-muted md:col-span-4">{t.about.methodology}</h2>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 md:col-span-8">
            {t.about.methodSteps.map((s, i) => (
              <li key={s.title}>
                <p className="num text-sm text-muted" dir="ltr">
                  0{i + 1}
                </p>
                <p className="mt-3 text-[1.75rem] font-medium tracking-tight">{s.title}</p>
                <p className="mt-2 text-[1rem] leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="write" className="container-um scroll-mt-24 py-24 sm:py-32">
        <div className="grid gap-10 bg-paper-2 px-6 py-14 sm:px-14 sm:py-20 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <h2 className="display text-[2.25rem] sm:text-[3.25rem]">{t.write.title}</h2>
            <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-ink-2">{t.write.intro}</p>
            <WriteToUsButton className="btn btn-dark mt-8">{t.write.title}</WriteToUsButton>
          </div>
          <div className="text-sm text-muted md:col-span-4">
            <p className="mb-2">{t.write.emailUs}</p>
            <EmailLinks labels={t.write} className="text-ink-2" />
          </div>
        </div>
      </section>
    </>
  );
}
