import Link from "next/link";

/** Title block for index pages, with optional breadcrumb. */
export default function PageHeader({ title, intro, crumb }: { title: string; intro?: string; crumb?: { href: string; label: string } }) {
  return (
    <header className="container-um pb-10 pt-10 sm:pb-14 sm:pt-16 lg:pt-20">
      {crumb && (
        <Link href={crumb.href} className="eyebrow link-underline text-faint hover:text-ink">
          {crumb.label}
        </Link>
      )}
      <h1 className="display mt-3 text-[2.75rem] sm:text-6xl lg:text-7xl">{title}</h1>
      {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
    </header>
  );
}
