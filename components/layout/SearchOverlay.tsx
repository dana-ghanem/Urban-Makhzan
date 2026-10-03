"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/types/content";
import { normalize } from "@/lib/utils";
import { ArrowIcon, CloseIcon, SearchIcon } from "@/components/ui/Icons";

export type SearchItem = { kind: string; title: string; alt: string; sub: string; href: string };

/** Site-wide search across places, articles, publications and projects (both languages). */
export default function SearchOverlay({
  locale,
  items,
  placeholder,
  closeLabel,
  onClose,
}: {
  locale: Locale;
  items: SearchItem[];
  placeholder: string;
  closeLabel: string;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);

  const results = useMemo(() => {
    const n = normalize(q.trim());
    if (!n) return items.slice(0, 8);
    return items.filter((i) => normalize(`${i.title} ${i.alt} ${i.sub}`).includes(n)).slice(0, 20);
  }, [q, items]);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink/60 backdrop-blur-[2px]" onClick={onClose} role="dialog" aria-modal="true" aria-label={placeholder}>
      <div className="fade-up bg-paper shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="container-um flex h-[var(--header-h)] items-center gap-3 border-b hairline">
          <SearchIcon className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-faint"
            dir="auto"
            lang={locale}
          />
          <button type="button" onClick={onClose} className="grid size-10 shrink-0 place-items-center text-muted hover:text-ink" aria-label={closeLabel}>
            <CloseIcon />
          </button>
        </div>
        <ul className="container-um thin-scrollbar max-h-[min(70dvh,560px)] overflow-y-auto py-2">
          {results.map((r) => (
            <li key={r.href}>
              <Link href={r.href} onClick={onClose} className="group flex items-center gap-4 border-b hairline py-3.5 last:border-0">
                <span className="eyebrow w-24 shrink-0 text-faint">{r.kind}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-serif text-lg">{r.title}</span>
                  <span className="block truncate text-sm text-muted">{r.sub}</span>
                </span>
                <ArrowIcon className="arrow shrink-0 text-faint group-hover:text-ink" size={18} />
              </Link>
            </li>
          ))}
          {results.length === 0 && <li className="py-8 text-center text-muted">{locale === "ar" ? "لا نتائج" : "No results"}</li>}
        </ul>
      </div>
    </div>
  );
}
