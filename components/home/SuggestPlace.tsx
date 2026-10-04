import type { Locale } from "@/types/content";
import { getDictionary } from "@/lib/i18n";
import { WriteToUsButton } from "@/components/contact/WriteToUs";
import LineArt from "@/components/ui/LineArt";
import { ArrowIcon } from "@/components/ui/Icons";

/**
 * Invites visitors to point the team to a place that should be documented.
 * The button opens "Write to us" with "Suggest a place" already chosen, so the
 * suggestion arrives in the admin's Messages inbox.
 */
export default function SuggestPlace({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <section className="container-um pt-4 sm:pt-6">
      <div className="relative grid overflow-hidden rounded-md bg-ink text-paper lg:grid-cols-12">
        <LineArt className="pointer-events-none absolute -bottom-8 end-0 hidden h-[115%] w-auto text-paper/[0.07] lg:block" />
        <div className="relative p-7 sm:p-10 lg:col-span-5 lg:p-12">
          <p className="eyebrow flex items-center gap-2.5 text-paper/55">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            {t.home.suggestKicker}
          </p>
          <h2 className="display mt-5 text-[2rem] sm:text-[2.75rem]">{t.home.suggestTitle}</h2>
          <span className="accent-rule mt-5" />
          <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-paper/70">{t.home.suggestText}</p>
          <WriteToUsButton subject={t.about.form.subjects[0]} className="btn btn-accent group mt-8">
            {t.about.form.subjects[0]} <ArrowIcon size={16} className="arrow" />
          </WriteToUsButton>
        </div>
        <ol className="relative grid gap-px border-t border-paper/10 bg-paper/10 sm:grid-cols-3 lg:col-span-7 lg:border-s lg:border-t-0">
          {t.home.suggestSteps.map((s, i) => (
            <li key={s.title} className="bg-ink p-7 sm:p-8">
              <p className="num text-[2.25rem] text-red" dir="ltr">
                0{i + 1}
              </p>
              <p className="display mt-5 text-[1.375rem]">{s.title}</p>
              <p className="mt-2 text-[0.875rem] leading-relaxed text-paper/60">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
