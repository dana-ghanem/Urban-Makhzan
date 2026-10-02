import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import PageHeader from "@/components/ui/PageHeader";
import ContactForm from "@/components/about/ContactForm";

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
      <PageHeader title={t.about.title} intro={t.about.intro} />

      <section className="container-um grid gap-12 border-t hairline py-14 md:grid-cols-2 lg:py-20">
        {[
          [t.about.vision, t.about.visionText],
          [t.about.mission, t.about.missionText],
        ].map(([title, text]) => (
          <div key={title}>
            <h2 className="eyebrow text-olive">{title}</h2>
            <p className="mt-4 font-serif text-2xl leading-snug text-ink-2 sm:text-[1.75rem]">{text}</p>
          </div>
        ))}
      </section>

      <section className="bg-ink text-paper">
        <div className="container-um py-16 lg:py-24">
          <h2 className="display text-[2.25rem] sm:text-5xl">{t.about.methodology}</h2>
          <ol className="mt-12 grid gap-px bg-paper/15 sm:grid-cols-2 lg:grid-cols-4">
            {t.about.methodSteps.map((s, i) => (
              <li key={s.title} className="bg-ink p-6 sm:p-8">
                <span className="font-mono text-xs tracking-widest text-sand" dir="ltr">
                  0{i + 1}
                </span>
                <h3 className="display mt-6 text-[1.75rem]">{s.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-paper/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="contact" className="container-um grid scroll-mt-20 gap-12 py-16 lg:grid-cols-[5fr_7fr] lg:py-24">
        <div>
          <h2 className="display text-[2.25rem] sm:text-5xl">{t.about.contact}</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">{t.about.contactText}</p>
          <a href="mailto:urbanmakhzan@gmail.com" className="link-underline mt-6 inline-block font-serif text-xl" dir="ltr">
            urbanmakhzan@gmail.com
          </a>
        </div>
        <ContactForm t={t.about.form} />
      </section>
    </>
  );
}
