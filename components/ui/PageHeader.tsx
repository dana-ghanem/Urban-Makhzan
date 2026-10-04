import Link from "next/link";
import LineArt from "./LineArt";

/** Opener for index pages: label, a large serif title with its red rule, the number of entries and an introduction. */
export default function PageHeader({
  title,
  intro,
  crumb,
  alt,
  count,
  countLabel,
  kicker,
}: {
  title: string;
  intro?: string;
  crumb?: { href: string; label: string };
  /** The title in the other language */
  alt?: { text: string; lang: "en" | "ar" };
  count?: number;
  countLabel?: string;
  /** Small spaced label above the title */
  kicker?: string;
}) {
  return (
    <header className="relative overflow-hidden border-b hairline">
      <LineArt className="pointer-events-none absolute -bottom-6 end-[4%] hidden h-[92%] w-auto text-ink/[0.07] md:block" />
      <div className="container-um relative pb-12 pt-12 sm:pb-16 sm:pt-20">
        {crumb && (
          <Link href={crumb.href} className="link-underline eyebrow text-muted hover:text-ink">
            {crumb.label}
          </Link>
        )}
        <p className="eyebrow flex items-center gap-2.5 text-muted">
          <span className="size-1.5 rounded-full bg-red" aria-hidden />
          {kicker ?? "Urban Makhzan"}
          {count !== undefined && (
            <>
              <span aria-hidden>·</span>
              <span dir="ltr">{count}</span>
              {countLabel && <span>{countLabel}</span>}
            </>
          )}
        </p>
        <h1 className="display mt-5 text-[3rem] sm:text-[4.75rem] lg:text-[6rem]">{title}</h1>
        <span className="accent-rule mt-6" />
        <div className="mt-6 grid gap-6 md:grid-cols-12">
          {intro && <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink-2 md:col-span-7 sm:text-[1.1875rem]">{intro}</p>}
          {alt && (
            <p className="quote text-[1.25rem] text-muted md:col-span-5 md:text-end" lang={alt.lang} dir={alt.lang === "ar" ? "rtl" : "ltr"}>
              {alt.text}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
