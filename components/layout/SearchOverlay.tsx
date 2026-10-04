"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/types/content";
import { cn, normalize } from "@/lib/utils";
import en from "@/lib/i18n/en";
import ar from "@/lib/i18n/ar";
import { ArrowIcon, ArticleIcon, BookIcon, CloseIcon, MapIcon, PinIcon, ProjectIcon, SearchIcon } from "@/components/ui/Icons";

export type SearchItem = { kind: string; title: string; alt: string; sub: string; href: string };

type Result = SearchItem & { group: "archive" | "places"; rank: number; key: string };
type PlaceFeature = { geometry: { coordinates: [number, number] }; properties: { name_en: string; name_ar: string; rank?: number; place?: string; category?: string } };

/** Icon for a result, from the section it links to. */
function KindIcon({ href }: { href: string }) {
  const Icon = href.includes("/articles/") ? ArticleIcon : href.includes("/publications/") ? BookIcon : href.includes("/projects/") ? ProjectIcon : href.includes("?at=") ? PinIcon : MapIcon;
  return <Icon size={17} />;
}

/** The matched part of a title highlighted (when it can be found as typed). */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  // Arabic letters must stay joined, so Arabic titles are not split for highlighting.
  const i = q && !/[؀-ۿ]/.test(text) ? text.toLocaleLowerCase().indexOf(q.toLocaleLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[2px] bg-red/12 px-px text-ink">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Towns, villages and landmarks of Lebanon (OpenStreetMap), loaded the first time the search opens. */
let placesCache: Promise<{ cities: PlaceFeature[]; pois: PlaceFeature[] }> | null = null;
const loadPlaces = () =>
  (placesCache ??= Promise.all([fetch("/geo/cities.geojson").then((r) => r.json()), fetch("/geo/pois.geojson").then((r) => r.json())])
    .then(([c, p]) => ({ cities: c.features as PlaceFeature[], pois: p.features as PlaceFeature[] }))
    .catch(() => {
      placesCache = null;
      return { cities: [], pois: [] };
    }));

/**
 * Site-wide search, live as you type: the archive (places documented by the
 * team, articles, publications, projects) and every town, village and
 * landmark on the map, in English and Arabic.
 */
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
  const isAr = locale === "ar";
  const router = useRouter();
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<"all" | "archive" | "places">("all");
  const [active, setActive] = useState(0);
  const [places, setPlaces] = useState<Result[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const label = {
    all: isAr ? "الكل" : "All",
    archive: isAr ? "الأرشيف" : "Archive",
    places: isAr ? "مدن وقرى ومعالم" : "Towns & landmarks",
    suggested: isAr ? "مدن رئيسية" : "Main cities",
    found: (n: number) => (isAr ? `${n} نتيجة` : `${n} result${n === 1 ? "" : "s"}`),
    none: isAr ? "لا نتائج" : "Nothing found",
    noneHint: isAr ? "جرّب كلمة أخرى، أو ابحث بالعربية أو بالإنكليزية." : "Try another spelling, or search in English or Arabic.",
    clear: isAr ? "مسح" : "Clear",
    keys: isAr ? "↑ ↓ للتنقل · Enter للفتح" : "↑ ↓ to move · Enter to open",
  };

  useEffect(() => {
    inputRef.current?.focus();
    document.documentElement.style.overflow = "hidden";
    let alive = true;
    const t = isAr ? ar : en;
    const placeKind: Record<string, string> = { city: isAr ? "مدينة" : "City", town: isAr ? "بلدة" : "Town", village: isAr ? "قرية" : "Village" };
    const onMap = isAr ? "على الخريطة" : "On the map";
    const zoom = (rank = 3) => (rank <= 1 ? 12 : rank === 2 ? 13 : rank === 3 ? 14 : 14.5);
    const name = (f: PlaceFeature) => (isAr ? f.properties.name_ar : f.properties.name_en) || f.properties.name_en;
    loadPlaces().then(({ cities, pois }) => {
      if (!alive) return;
      setPlaces([
        ...cities.map(
          (f, i): Result => ({
            key: `c${i}`,
            group: "places",
            rank: f.properties.rank ?? 4,
            kind: placeKind[f.properties.place ?? "village"] ?? placeKind.village,
            title: name(f),
            alt: `${f.properties.name_en} ${f.properties.name_ar}`,
            sub: onMap,
            href: `/${locale}/map?at=${f.geometry.coordinates[0]},${f.geometry.coordinates[1]},${zoom(f.properties.rank)}`,
          }),
        ),
        ...pois.map(
          (f, i): Result => ({
            key: `p${i}`,
            group: "places",
            rank: 2.5,
            kind: t.labels.poi[(f.properties.category ?? "landmark") as keyof typeof t.labels.poi] ?? t.labels.poi.landmark,
            title: name(f),
            alt: `${f.properties.name_en} ${f.properties.name_ar}`,
            sub: onMap,
            href: `/${locale}/map?at=${f.geometry.coordinates[0]},${f.geometry.coordinates[1]},15.5`,
          }),
        ),
      ]);
    });
    return () => {
      alive = false;
      document.documentElement.style.overflow = "";
    };
  }, [locale, isAr]);

  const archive: Result[] = useMemo(() => items.map((i, n) => ({ ...i, key: `a${n}`, group: "archive" as const, rank: 0 })), [items]);
  const query = normalize(q.trim());

  const results = useMemo(() => {
    if (!query) {
      // Before typing: what is in the archive, then the main cities.
      const start = [...archive.slice(0, 6), ...(places ?? []).filter((p) => p.rank === 1)];
      return start.filter((r) => group === "all" || r.group === group).slice(0, 14);
    }
    const pool = [...(group !== "places" ? archive : []), ...(group !== "archive" ? (places ?? []) : [])];
    const scored: { r: Result; s: number }[] = [];
    for (const r of pool) {
      const title = normalize(r.title);
      let s = -1;
      if (title.startsWith(query)) s = 0;
      else if (title.split(/[\s-]+/).some((w) => w.startsWith(query))) s = 1;
      else if (title.includes(query)) s = 2;
      else if (normalize(r.alt).includes(query) || normalize(r.sub).includes(query)) s = 3;
      if (s >= 0) scored.push({ r, s: s * 10 + (r.group === "archive" ? 0 : 5) + r.rank });
    }
    return scored
      .sort((a, b) => a.s - b.s)
      .slice(0, 40)
      .map((x) => x.r);
  }, [query, group, archive, places]);

  // Keep the highlighted row valid and in view.
  const current = Math.min(active, Math.max(0, results.length - 1));
  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${current}"]`)?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.min(current + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(Math.max(current - 1, 0));
    } else if (e.key === "Enter" && results[current]) {
      e.preventDefault();
      onClose();
      router.push(results[current].href);
    }
  };

  const archiveFirst = results.findIndex((r) => r.group === "archive");
  const placesFirst = results.findIndex((r) => r.group === "places");
  const showGroups = archiveFirst !== -1 && placesFirst !== -1;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink/55 backdrop-blur-[3px] sm:items-center sm:px-4 sm:pt-[8vh]" onClick={onClose} role="dialog" aria-modal="true" aria-label={placeholder} onKeyDown={onKeyDown}>
      <div
        className="fade-up flex h-full w-full flex-col overflow-hidden bg-paper sm:h-auto sm:max-h-[80vh] sm:max-w-2xl sm:rounded-xl sm:border sm:border-line sm:shadow-[0_30px_80px_-30px_rgb(17_17_17/0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search field */}
        <div className="flex items-center gap-2 p-3 sm:p-4">
          <label className="flex h-13 min-w-0 flex-1 items-center gap-3 rounded-full border border-line-strong bg-card px-4 transition-[border-color,box-shadow] focus-within:border-ink focus-within:shadow-[0_0_0_4px_rgb(17_17_17/0.06)]">
            <SearchIcon size={19} className="shrink-0 text-muted" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              placeholder={isAr ? "ابحث عن مكان، مدينة، مقال…" : "Search a place, town, article…"}
              className="search-input h-full min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-faint"
              dir="auto"
              lang={locale}
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              role="combobox"
              aria-expanded="true"
              aria-controls="search-results"
              aria-activedescendant={results[current] ? `sr-${results[current].key}` : undefined}
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  inputRef.current?.focus();
                }}
                className="grid size-7 shrink-0 place-items-center rounded-full bg-paper-2 text-muted transition-colors hover:bg-ink hover:text-paper"
                aria-label={label.clear}
              >
                <CloseIcon size={13} />
              </button>
            )}
          </label>
          <button type="button" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper" aria-label={closeLabel}>
            <CloseIcon size={18} />
          </button>
        </div>

        {/* What to search */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pb-3 sm:px-4">
          {(["all", "archive", "places"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGroup(g);
                setActive(0);
                inputRef.current?.focus();
              }}
              className={cn("chip shrink-0 transition-colors", group === g ? "border-ink bg-ink text-paper" : "hover:border-ink")}
            >
              {label[g]}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between border-y hairline bg-paper-2/60 px-4 py-2 sm:px-5">
          <p className="eyebrow !text-[0.625rem] text-muted" aria-live="polite">
            {places === null ? "…" : query ? label.found(results.length) : label.suggested}
          </p>
          <p className="hidden text-[0.6875rem] text-faint sm:block">{label.keys}</p>
        </div>

        {/* Results, updated on every key */}
        <ul ref={listRef} id="search-results" role="listbox" className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-2 sm:p-3">
          {results.map((r, i) => (
            <li key={r.key} role="presentation">
              {showGroups && query && (i === archiveFirst || i === placesFirst) && (
                <p className="eyebrow px-2.5 pb-1 pt-3 !text-[0.5625rem] text-faint">{r.group === "archive" ? label.archive : label.places}</p>
              )}
              <Link
                id={`sr-${r.key}`}
                data-i={i}
                href={r.href}
                prefetch={false}
                onClick={onClose}
                onMouseMove={() => current !== i && setActive(i)}
                role="option"
                aria-selected={i === current}
                className={cn("group flex items-center gap-3.5 rounded-lg px-2.5 py-2.5 transition-colors", i === current && "bg-card")}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full border transition-colors",
                    i === current ? "border-ink bg-ink text-paper" : r.group === "archive" ? "border-red/40 bg-card text-red" : "hairline bg-card text-ink-2",
                  )}
                >
                  <KindIcon href={r.href} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-serif text-[1.0625rem] leading-snug" dir="auto">
                    <Highlight text={r.title} query={q} />
                  </span>
                  <span className="mt-0.5 flex items-center gap-2 truncate text-[0.8125rem] text-muted">
                    <span className="eyebrow !text-[0.5625rem] text-faint">{r.kind}</span>
                    {r.sub && <span className="truncate">{r.sub}</span>}
                  </span>
                </span>
                <ArrowIcon className={cn("arrow shrink-0", i === current ? "text-ink" : "text-faint")} size={17} />
              </Link>
            </li>
          ))}
          {places !== null && results.length === 0 && (
            <li className="px-4 py-14 text-center">
              <span className="mx-auto mb-4 grid size-12 place-items-center rounded-full border hairline text-faint">
                <SearchIcon size={20} />
              </span>
              <p className="font-serif text-[1.375rem]">{label.none}</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{label.noneHint}</p>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
