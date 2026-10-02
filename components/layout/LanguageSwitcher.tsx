"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Switches to the same page in the other language, keeping query and hash
 * (e.g. the selected site on the map). A full navigation is used so the
 * document direction and fonts switch cleanly.
 */
export default function LanguageSwitcher({ locale, label, aria, className }: { locale: Locale; label: string; aria: string; className?: string }) {
  const pathname = usePathname();
  const other: Locale = locale === "en" ? "ar" : "en";
  const target = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), `/${other}`);

  return (
    <a
      href={target}
      hrefLang={other}
      lang={other}
      aria-label={aria}
      onClick={(e) => {
        e.preventDefault();
        window.location.assign(target + window.location.search + window.location.hash);
      }}
      className={cn(
        "inline-flex h-9 items-center border border-paper/30 px-3 text-sm text-paper/90 transition-colors hover:border-paper hover:text-paper",
        other === "ar" ? "font-[family-name:var(--font-plex-ar)]" : "font-[family-name:var(--font-inter)] tracking-wide",
        className,
      )}
    >
      {label}
    </a>
  );
}
