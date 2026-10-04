"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/types/content";
import { SearchIcon } from "@/components/ui/Icons";
import LanguageSwitcher from "./LanguageSwitcher";
import SearchOverlay, { type SearchItem } from "./SearchOverlay";
import { useWriteToUs } from "@/components/contact/WriteToUs";

type Props = {
  locale: Locale;
  t: { nav: Dictionary["nav"]; lang: Dictionary["lang"]; pillars: Dictionary["pillars"]; tagline: string; write: Dictionary["write"] };
  searchIndex: SearchItem[];
};

const sections = ["map", "articles", "publications", "projects", "about"] as const;

export default function Header({ locale, t, searchIndex }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  // Close the search whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Ctrl+Alt+A (Ctrl+Option+A on Mac): admin dashboard, or its login page when signed out.
      if (e.ctrlKey && e.altKey && e.code === "KeyA") {
        e.preventDefault();
        router.push("/adchanges/dashboard");
        return;
      }
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/input|textarea|select/i.test((e.target as HTMLElement).tagName))) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const isActive = (s: string) => pathname.startsWith(`/${locale}/${s}`) || (s === "map" && pathname.startsWith(`/${locale}/sites`));
  const { open: openWrite } = useWriteToUs();

  return (
    <>
      {/* Thin black strip with the motto */}
      <div className="masthead-top hidden bg-ink text-paper/70 md:block">
        <div className="container-um flex h-8 items-center justify-between">
          <p className="eyebrow !text-[0.625rem]">{t.tagline}</p>
          <p className="eyebrow flex items-center gap-2 !text-[0.625rem]">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            {locale === "ar" ? "لبنان" : "Lebanon"}
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b hairline bg-paper/90 backdrop-blur-lg">
        <div className="container-um flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href={`/${locale}`} className="flex shrink-0 items-center" aria-label="Urban Makhzan home page">
            <Image src="/brand/logo-dark.png" alt="Urban Makhzan" width={784} height={332} className="h-8 w-auto sm:h-9" preload />
          </Link>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
            {sections.map((s) => (
              <Link
                key={s}
                href={`/${locale}/${s}`}
                className="nav-link eyebrow py-2"
                aria-current={isActive(s) ? "page" : undefined}
              >
                {t.nav[s]}
              </Link>
            ))}
          </nav>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 lg:flex-none">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 min-w-0 max-w-56 flex-1 items-center gap-2.5 rounded-full border border-line-strong bg-card px-3.5 text-sm text-muted transition-colors hover:border-ink hover:text-ink lg:w-12 lg:flex-none lg:justify-center lg:px-0 xl:w-56 xl:justify-start xl:px-4"
              aria-label={t.nav.search}
            >
              <SearchIcon size={16} className="shrink-0" />
              <span className="flex-1 truncate text-start lg:hidden xl:inline">{t.nav.search}</span>
              <kbd className="hidden font-sans text-[0.6875rem] text-faint xl:inline" dir="ltr">
                Ctrl K
              </kbd>
            </button>
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} />
            <button type="button" onClick={() => openWrite()} className="btn btn-dark ms-1 hidden !min-h-10 !py-2 lg:inline-flex">
              {t.write.title}
            </button>
          </div>
        </div>
        <nav className="no-scrollbar container-um flex h-[var(--subnav-h)] items-center gap-5 overflow-x-auto border-t hairline lg:hidden" aria-label="Main">
          {sections.map((s) => (
            <Link
              key={s}
              href={`/${locale}/${s}`}
              className="nav-link eyebrow shrink-0 py-2.5 !tracking-[0.14em]"
              aria-current={isActive(s) ? "page" : undefined}
            >
              {t.nav[s]}
            </Link>
          ))}
          <button type="button" onClick={() => openWrite()} className="nav-link eyebrow ms-auto shrink-0 py-2.5 !tracking-[0.14em] !text-red hover:!text-ink active:!text-ink">
            {t.write.title}
          </button>
        </nav>
      </header>


      {searchOpen && <SearchOverlay locale={locale} items={searchIndex} placeholder={t.nav.search} closeLabel={t.nav.close} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
