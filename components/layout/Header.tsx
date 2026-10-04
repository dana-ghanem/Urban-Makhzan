"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/types/content";
import { cn } from "@/lib/utils";
import { ArrowIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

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

      <header className="sticky top-0 z-50 h-[var(--header-h)] border-b hairline bg-paper/90 backdrop-blur-lg">
        <div className="container-um flex h-full items-center justify-between gap-6">
          <Link href={`/${locale}`} className="flex shrink-0 items-center" aria-label="Urban Makhzan home page">
            <Image src="/brand/logo-dark.png" alt="Urban Makhzan" width={784} height={332} className="h-8 w-auto sm:h-9" preload />
          </Link>

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
            {sections.map((s) => (
              <Link
                key={s}
                href={`/${locale}/${s}`}
                className={cn("eyebrow relative flex items-center gap-2 py-2 transition-colors", isActive(s) ? "text-ink" : "text-muted hover:text-ink")}
                aria-current={isActive(s) ? "page" : undefined}
              >
                {isActive(s) && <span className="size-1.5 rounded-full bg-red" aria-hidden />}
                {t.nav[s]}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 w-56 items-center gap-2.5 rounded-full border hairline bg-card px-4 text-sm text-faint transition-colors hover:border-line-strong hover:text-muted xl:flex"
            >
              <SearchIcon size={16} />
              <span className="flex-1 text-start">{t.nav.search}</span>
              <kbd className="font-sans text-[0.6875rem] text-faint" dir="ltr">
                Ctrl K
              </kbd>
            </button>
            <button type="button" onClick={() => setSearchOpen(true)} className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-paper-2 xl:hidden" aria-label={t.nav.search}>
              <SearchIcon size={18} />
            </button>
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} className="hidden sm:inline-flex" />
            <button type="button" onClick={() => openWrite()} className="btn btn-dark ms-1 hidden !min-h-10 !py-2 lg:inline-flex">
              {t.write.title}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="grid size-10 place-items-center rounded-full border hairline lg:hidden"
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Phones and tablets: a black full-screen menu */}
      {menuOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overflow-y-auto bg-ink text-paper lg:hidden">
          <nav className="container-um flex-1 pt-8" aria-label="Main">
            <p className="eyebrow text-paper/50">{t.tagline}</p>
            <span className="accent-rule mt-4" />
            <ul className="mt-6">
              {t.pillars.map((p, i) => (
                <li key={p.key} className="fade-up border-b border-paper/10" style={{ animationDelay: `${i * 35}ms` }}>
                  <Link href={`/${locale}/${p.key}`} className="group flex items-center justify-between gap-4 py-5">
                    <span className="flex items-center gap-3">
                      <span className={cn("size-1.5 rounded-full", isActive(p.key) ? "bg-red" : "bg-transparent")} aria-hidden />
                      <span className="display text-[2.25rem]">{p.title}</span>
                    </span>
                    <span className="flex items-center gap-3 text-sm text-paper/50">
                      <span className="hidden xs:inline">{p.question}</span>
                      <ArrowIcon size={16} className="arrow" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openWrite();
              }}
              className="btn btn-accent mt-8 w-full justify-center"
            >
              {t.write.title}
            </button>
          </nav>
          <div className="container-um flex items-center justify-between gap-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6">
            <Image src="/brand/logo-light.png" alt="" width={784} height={332} className="h-7 w-auto opacity-80" />
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} tone="paper" />
          </div>
        </div>
      )}

      {searchOpen && <SearchOverlay locale={locale} items={searchIndex} placeholder={t.nav.search} closeLabel={t.nav.close} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
