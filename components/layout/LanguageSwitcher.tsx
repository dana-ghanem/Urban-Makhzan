"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Switches to the same page in the other language, keeping query and hash
 * (e.g. the selected site on the map). A full navigation is used so the
 * document direction and fonts switch cleanly.
 */
export default function LanguageSwitcher({ locale, label, aria, className, tone = "ink" }: { locale: Locale; label: string; aria: string; className?: string; tone?: "ink" | "paper" }) {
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
        "inline-flex h-10 items-center rounded-full px-3 text-[0.9375rem] transition-colors",
        tone === "ink" ? "text-ink hover:bg-paper-2" : "text-paper hover:bg-paper/10",
        other === "ar" ? "font-[family-name:var(--font-readex)]" : "font-[family-name:var(--font-instrument)]",
        className,
      )}
    >
      {label}
    </a>
  );
}
