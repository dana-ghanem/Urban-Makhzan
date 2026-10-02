"use client";

import { useState } from "react";
import type { Locale } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Wraps the bilingual spread. On large screens both pages show side by side;
 * on phones and tablets a sticky switch shows one language at a time.
 */
export default function SpreadToggle({ initial, label, children }: { initial: Locale; label: string; children: React.ReactNode }) {
  const [lang, setLang] = useState<Locale>(initial);
  return (
    <div className="spread" data-lang={lang} dir="ltr">
      <div className="sticky top-[var(--header-h)] z-20 -mx-4 mb-6 flex items-center justify-between gap-3 border-b hairline bg-paper/95 px-4 py-2.5 backdrop-blur sm:-mx-7 sm:px-7 lg:hidden">
        <span className="eyebrow text-faint" dir={initial === "ar" ? "rtl" : "ltr"}>
          {label}
        </span>
        <div className="flex border border-line-strong" role="tablist">
          {(["en", "ar"] as const).map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={lang === l}
              onClick={() => setLang(l)}
              className={cn("h-9 px-4 text-sm transition-colors", lang === l ? "bg-ink text-paper" : "text-ink-2", l === "ar" && "font-[family-name:var(--font-plex-ar)]")}
            >
              {l === "en" ? "English" : "العربية"}
            </button>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
