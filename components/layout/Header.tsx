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

type Props = {
  locale: Locale;
  t: { nav: Dictionary["nav"]; lang: Dictionary["lang"]; pillars: Dictionary["pillars"]; tagline: string };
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

  return (
    <>
      <header className="sticky top-0 z-50 h-[var(--header-h)] bg-ink text-paper">
        <div className="container-um flex h-full items-center justify-between gap-4">
          <Link href={`/${locale}`} className="flex shrink-0 items-center" aria-label="Urban Makhzan home page">
            <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-8 w-auto sm:h-9" preload />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {sections.map((s) => (
              <Link
                key={s}
                href={`/${locale}/${s}`}
                className={cn(
                  "eyebrow relative px-3.5 py-2 text-paper/75 transition-colors hover:text-paper",
                  isActive(s) && "text-paper after:absolute after:inset-x-3.5 after:-bottom-[17px] after:h-0.5 after:bg-sand",
                )}
                aria-current={isActive(s) ? "page" : undefined}
              >
                {t.nav[s]}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center text-paper/80 transition-colors hover:text-paper"
              aria-label={t.nav.search}
            >
              <SearchIcon />
            </button>
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} className="hidden sm:inline-flex" />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="grid size-10 place-items-center lg:hidden"
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col overflow-y-auto bg-ink text-paper lg:hidden"
        >
          <nav className="container-um flex-1 py-6" aria-label="Main">
            <ul className="divide-y divide-paper/10 border-y border-paper/10">
              {t.pillars.map((p, i) => (
                <li key={p.key} className="fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                  <Link href={`/${locale}/${p.key}`} className="flex items-baseline justify-between gap-4 py-5">
                    <span className={cn("display text-[2rem]", isActive(p.key) && "text-sand")}>{p.title}</span>
                    <span className="text-sm text-paper/55">{p.question}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="container-um flex items-center justify-between gap-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
            <span className="eyebrow text-paper/50">{t.tagline}</span>
            <LanguageSwitcher locale={locale} label={t.lang.switchTo} aria={t.lang.switchLabel} />
          </div>
        </div>
      )}

      {searchOpen && <SearchOverlay locale={locale} items={searchIndex} placeholder={t.nav.search} closeLabel={t.nav.close} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
