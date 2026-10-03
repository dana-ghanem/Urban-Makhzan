import Link from "next/link";

/** Opener for index pages: a large title, its translation, the number of entries and an introduction. */
export default function PageHeader({
  title,
  intro,
  crumb,
  alt,
  count,
  countLabel,
}: {
  title: string;
  intro?: string;
  crumb?: { href: string; label: string };
  /** The title in the other language */
  alt?: { text: string; lang: "en" | "ar" };
  count?: number;
  countLabel?: string;
}) {
  return (
    <header className="container-um pb-12 pt-14 sm:pb-16 sm:pt-24">
      {crumb && (
        <Link href={crumb.href} className="link-underline text-sm text-muted hover:text-ink">
          {crumb.label}
        </Link>
      )}
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <h1 className="display text-[3rem] sm:text-[5rem] lg:text-[6.5rem]">{title}</h1>
        {count !== undefined && (
          <span className="num text-[1.25rem] text-muted sm:text-[1.75rem]" dir="ltr">
            ({count})
          </span>
        )}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-12">
        {intro && <p className="max-w-2xl text-[1.125rem] leading-relaxed text-ink-2 md:col-span-8 sm:text-[1.25rem]">{intro}</p>}
        {alt && (
          <p className="text-[1.125rem] text-muted md:col-span-4 md:text-end" lang={alt.lang} dir={alt.lang === "ar" ? "rtl" : "ltr"}>
            {alt.text}
            {countLabel && count !== undefined && <span className="sr-only"> {countLabel}</span>}
          </p>
        )}
      </div>
    </header>
  );
}
