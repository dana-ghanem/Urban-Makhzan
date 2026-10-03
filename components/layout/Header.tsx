"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";
import type { Locale } from "@/types/content";
import { cn } from "@/lib/utils";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/ui/Icons";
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
      <header className="sticky top-0 z-50 h-[var(--header-h)] border-b hairline bg-paper/85 backdrop-blur-lg">
        <div className="container-um flex h-full items-center justify-between gap-6">
          <Link href={`/${locale}`} className="flex shrink-0 items-center" aria-label="Urban Makhzan home page">
            <Image src="/brand/logo-dark.png" alt="Urban Makhzan" width={784} height={332} className="h-7 w-auto sm:h-8" preload />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {sections.map((s) => (
              <Link
                key={s}
                href={`/${locale}/${s}`}
                className={cn("relative py-2 text-[0.9375rem] transition-colors", isActive(s) ? "text-ink" : "text-muted hover:text-ink")}
                aria-current={isActive(s) ? "page" : undefined}
              >
                {t.nav[s]}
                {isActive(s) && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-ink" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={() => setSearchOpen(true)} className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-paper-2" aria-label={t.nav.search}>
              <SearchIcon size={18} />
            </button>
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} className="hidden sm:inline-flex" />
            <button type="button" onClick={() => openWrite()} className="btn btn-dark ms-1 hidden !min-h-10 !py-2 lg:inline-flex">
              {t.write.title}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-10 items-center gap-2 rounded-full px-3 text-[0.9375rem] hover:bg-paper-2 lg:hidden"
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
              <span>{menuOpen ? t.nav.close : t.nav.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Phones and tablets: a simple full-screen menu */}
      {menuOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overflow-y-auto bg-paper lg:hidden">
          <nav className="container-um flex-1 pt-6" aria-label="Main">
            <ul>
              {t.pillars.map((p, i) => (
                <li key={p.key} className="fade-up border-b hairline" style={{ animationDelay: `${i * 35}ms` }}>
                  <Link href={`/${locale}/${p.key}`} className="flex items-baseline justify-between gap-4 py-5">
                    <span className={cn("display text-[2.25rem]", isActive(p.key) ? "text-ink" : "text-ink/80")}>{p.title}</span>
                    <span className="text-sm text-muted">{p.question}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => { setMenuOpen(false); openWrite(); }} className="btn btn-dark mt-8 w-full justify-center">
              {t.write.title}
            </button>
          </nav>
          <div className="container-um flex items-center justify-between gap-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6">
            <span className="text-sm text-muted">{t.tagline}</span>
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} />
          </div>
        </div>
      )}

      {searchOpen && <SearchOverlay locale={locale} items={searchIndex} placeholder={t.nav.search} closeLabel={t.nav.close} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
