"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Condition, Locale, SiteType } from "@/types/content";
import type { Dictionary } from "@/lib/i18n/en";
import type { MapSite, MapTag } from "@/lib/map/types";
import { cn, normalize } from "@/lib/utils";
import { conditionColor, ConditionDot } from "@/components/ui/ConditionBadge";
import { ArrowIcon, CloseIcon, FilterIcon, LayersIcon, ListIcon, MapIcon, SearchIcon, TargetIcon } from "@/components/ui/Icons";
import LebanonMap, { type MapController } from "./LebanonMap";
import Filters, { activeFilterCount, emptyFilters, type FilterState } from "./Filters";
import { poiSvg } from "@/lib/map/icons";

type Props = {
  locale: Locale;
  t: Dictionary;
  sites: MapSite[];
  tags?: MapTag[];
  initialSlug?: string;
  /** "articles/slug" — opens a tagged item */
  initialTag?: string;
  initialDetails?: boolean;
  initialAt?: { lon: number; lat: number; zoom: number };
  /** Open with the period filter set (from the home page's layers of time) */
  initialPeriod?: FilterState["period"];
};

const desktopQuery = "(min-width: 1024px)";
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(desktopQuery);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  );
}

export default function MapExplorer({ locale, t, sites, tags = [], initialSlug, initialTag, initialDetails = false, initialAt, initialPeriod }: Props) {
  const isDesktop = useIsDesktop();
  const rtl = locale === "ar";
  const [filters, setFilters] = useState<FilterState>(initialPeriod ? { ...emptyFilters, period: initialPeriod } : emptyFilters);
  const [view, setView] = useState<"map" | "list">("map");
  const [details, setDetails] = useState(initialDetails);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => sites.find((s) => s.slug === initialSlug)?.id ?? tags.find((x) => `${x.kind}/${x.slug}` === initialTag)?.id ?? null,
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const controller = useRef<MapController | null>(null);
  const q = useDeferredValue(filters.q);

  const filtered = useMemo(() => {
    const n = normalize(q.trim());
    return sites.filter(
      (s) =>
        (!filters.types.length || filters.types.includes(s.type)) &&
        (!filters.conditions.length || filters.conditions.includes(s.condition)) &&
        (!filters.governorate || s.governorate === filters.governorate) &&
        (!filters.period || s.periods.includes(filters.period)) &&
        (!n || normalize(`${s.name} ${s.nameAlt} ${s.locality} ${s.caza} ${s.um_id}`).includes(n)),
    );
  }, [sites, filters.types, filters.conditions, filters.governorate, filters.period, q]);

  // Tags follow the search box; heritage filters (type, condition, period, place) apply to sites only.
  const visibleTags = useMemo(() => {
    if (activeFilterCount(filters) > 0) return [];
    const n = normalize(q.trim());
    return tags.filter((x) => !n || normalize(`${x.title} ${x.titleAlt}`).includes(n));
  }, [tags, filters, q]);
  const visibleIds = useMemo(() => [...filtered.map((s) => s.id), ...visibleTags.map((x) => x.id)], [filtered, visibleTags]);
  const typeCounts = useMemo(() => countBy(sites, (s) => s.type), [sites]) as Partial<Record<SiteType, number>>;
  const conditionCounts = useMemo(() => countBy(sites, (s) => s.condition), [sites]) as Partial<Record<Condition, number>>;
  const selected = sites.find((s) => s.id === selectedId) ?? null;
  const selectedTag = tags.find((x) => x.id === selectedId) ?? null;
  const nActive = activeFilterCount(filters);

  // Keep the URL shareable (?site=slug&details=1) without adding history entries.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (selected) url.searchParams.set("site", selected.slug);
    else url.searchParams.delete("site");
    if (selectedTag) url.searchParams.set("tag", `${selectedTag.kind}/${selectedTag.slug}`);
    else url.searchParams.delete("tag");
    if (details) url.searchParams.set("details", "1");
    else url.searchParams.delete("details");
    window.history.replaceState(window.history.state, "", url);
  }, [selected, selectedTag, details]);

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      if (id) setView("map");
    },
    [setSelectedId],
  );

  const selectPadding = isDesktop
    ? rtl
      ? { left: 400, top: 80, bottom: 80, right: 80 }
      : { right: 400, top: 80, bottom: 80, left: 80 }
    : { top: 130, bottom: 300, left: 40, right: 40 };
  const framePadding = isDesktop ? { top: 70, bottom: 40, left: 40, right: 40 } : { top: 120, bottom: 30, left: 16, right: 16 };

  const countLabel = `${filtered.length} ${filtered.length === 1 ? t.map.result : t.map.results}`;

  const detailsToggle = (
    <button
      type="button"
      role="switch"
      aria-checked={details}
      onClick={() => setDetails((d) => !d)}
      className={cn(
        "group flex items-center gap-3 border bg-paper text-start shadow-[0_6px_20px_rgb(30_33_36/0.12)] transition-colors",
        details ? "border-ink" : "border-line-strong hover:border-ink",
        isDesktop ? "px-4 py-3" : "h-10 px-3",
      )}
    >
      <LayersIcon size={isDesktop ? 20 : 18} className={details ? "text-ink" : "text-muted"} />
      <span className="min-w-0">
        <span className={cn("block font-semibold leading-tight", isDesktop ? "text-sm" : "text-[0.8125rem]")}>{t.map.detailsToggle}</span>
        {isDesktop && <span className="mt-0.5 block max-w-56 text-xs leading-snug text-muted">{details ? t.map.detailsOn : t.map.detailsOff}</span>}
      </span>
      <span className={cn("relative ms-1 h-5 w-9 shrink-0 rounded-full transition-colors", details ? "bg-ink" : "bg-line-strong")} aria-hidden>
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-paper shadow transition-[inset-inline-start] duration-300",
            details ? "start-[18px]" : "start-0.5",
          )}
        />
      </span>
    </button>
  );

  const viewToggle = (
    <div className="flex h-10 shrink-0 border border-line-strong bg-paper" role="tablist">
      {(["map", "list"] as const).map((v) => (
        <button
          key={v}
          role="tab"
          aria-selected={view === v}
          onClick={() => setView(v)}
          className={cn("flex items-center gap-1.5 px-3 text-[0.8125rem] font-medium transition-colors", view === v ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2")}
        >
          {v === "map" ? <MapIcon size={16} /> : <ListIcon size={16} />}
          {v === "map" ? t.map.viewMap : t.map.viewList}
        </button>
      ))}
    </div>
  );

  const searchBox = (
    <label className="relative block flex-1">
      <span className="sr-only">{t.map.searchPlaceholder}</span>
      <SearchIcon size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={filters.q}
        onChange={(e) => setFilters({ ...filters, q: e.target.value })}
        placeholder={t.map.searchPlaceholder}
        className="h-11 w-full border border-line-strong bg-paper pe-3 ps-10 text-[0.9375rem] outline-none transition-colors placeholder:text-faint focus:border-ink"
        dir="auto"
      />
    </label>
  );

  return (
    <div className="relative flex h-[calc(100dvh-var(--sticky-h))] overflow-hidden bg-paper">
      {/* ---------- Desktop panel ---------- */}
      {isDesktop && (
        <aside className="thin-scrollbar flex w-[380px] shrink-0 flex-col overflow-y-auto border-e hairline bg-paper xl:w-[400px]">
          <div className="border-b hairline px-6 pb-5 pt-6">
            <h1 className="display text-[2rem]">{t.map.title}</h1>
            <div className="mt-5 flex gap-2">{searchBox}</div>
            <div className="mt-3 flex items-center justify-between">
              {viewToggle}
              <span className="text-sm text-muted">{countLabel}</span>
            </div>
          </div>
          <div className="border-b hairline px-6 py-6">
            <Filters t={t} value={filters} onChange={setFilters} typeCounts={typeCounts} conditionCounts={conditionCounts} />
            {(nActive > 0 || filters.q) && (
              <button onClick={() => setFilters(emptyFilters)} className="eyebrow mt-6 text-rust hover:underline">
                {t.map.reset}
              </button>
            )}
          </div>
          <ul className="flex-1 px-3 py-3">
            {filtered.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => select(s.id)}
                  className={cn("flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors hover:bg-paper-2", s.id === selectedId && "bg-paper-2")}
                >
                  <span className="relative size-12 shrink-0 overflow-hidden bg-paper-3">
                    {s.cover ? <Image src={s.cover} alt="" fill sizes="48px" className="object-cover" quality={70} /> : <span className="hatch absolute inset-0" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-[1.0625rem] leading-tight">{s.name}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <ConditionDot condition={s.condition} />
                      <span className="truncate">
                        {s.locality} · {t.labels.type[s.type]}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && visibleTags.length === 0 && <EmptyState t={t} onReset={() => setFilters(emptyFilters)} />}
            {visibleTags.length > 0 && (
              <>
                <li className="eyebrow mt-4 border-t hairline px-3 pb-1 pt-4 text-faint">{t.map.tagsLegend}</li>
                {visibleTags.map((x) => (
                  <li key={x.id}>
                    <button
                      onClick={() => select(x.id)}
                      className={cn("flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors hover:bg-paper-2", x.id === selectedId && "bg-paper-2")}
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden bg-paper-3">
                        {x.cover ? <Image src={x.cover} alt="" fill sizes="48px" className="object-cover" quality={70} /> : <span className="hatch absolute inset-0" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-serif text-[1.0625rem] leading-tight">{x.title}</span>
                        <span className="mt-1 block text-xs text-muted">{t.map.tagKind[x.kind]}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </>
            )}
          </ul>
        </aside>
      )}

      {/* ---------- Map + overlays ---------- */}
      <div className="relative min-w-0 flex-1">
        <LebanonMap
          locale={locale}
          sites={sites}
          tags={tags}
          tagLabels={t.map.tagKind}
          visibleIds={visibleIds}
          selectedId={selectedId}
          onSelect={select}
          details={details}
          selectPadding={selectPadding}
          framePadding={framePadding}
          controllerRef={controller}
          poiLabels={t.labels.poi}
          initialAt={initialAt}
          className={cn(view === "list" && "invisible")}
        />

        {/* Mobile top bar */}
        {!isDesktop && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 space-y-2 p-3">
            <div className="pointer-events-auto flex gap-2 shadow-[0_6px_20px_rgb(30_33_36/0.12)]">
              {searchBox}
              <button
                onClick={() => setSheetOpen(true)}
                className="relative grid size-11 shrink-0 place-items-center border border-line-strong bg-paper"
                aria-label={t.map.filters}
              >
                <FilterIcon />
                {nActive > 0 && <span className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[0.6875rem] text-paper">{nActive}</span>}
              </button>
            </div>
            <div className="pointer-events-auto flex items-center justify-between gap-2">
              {viewToggle}
              {view === "map" && detailsToggle}
            </div>
          </div>
        )}

        {sites.length === 0 && view === "map" && (
          <div className="pointer-events-none absolute inset-x-3 bottom-24 z-10 flex justify-center lg:bottom-auto lg:top-4 lg:start-auto lg:end-4 lg:inset-x-auto">
            <p className="max-w-sm border border-line-strong bg-paper/95 px-4 py-3 text-sm leading-relaxed text-ink-2 shadow-[0_6px_20px_rgb(30_33_36/0.12)]">{t.site.emptyMap}</p>
          </div>
        )}

        {/* Desktop toggle */}
        {isDesktop && view === "map" && <div className="absolute start-4 top-4 z-20">{detailsToggle}</div>}

        {/* Zoom & reset */}
        {view === "map" && (
          <div className={cn("absolute end-3 z-10 flex flex-col border border-line-strong bg-paper shadow-[0_6px_20px_rgb(30_33_36/0.12)]", isDesktop ? "bottom-10" : selected || selectedTag ? "hidden" : "bottom-10")}>
            <MapBtn label="+" onClick={() => controller.current?.zoomIn()} aria="Zoom in" />
            <MapBtn label="−" onClick={() => controller.current?.zoomOut()} aria="Zoom out" />
            <MapBtn label={<TargetIcon size={17} />} onClick={() => controller.current?.resetView()} aria={t.map.resetView} />
          </div>
        )}

        {/* Legend */}
        {view === "map" && (isDesktop || (!selected && !selectedTag)) && (
          <div className="absolute bottom-10 start-3 z-10 max-w-[calc(100%-5rem)]">
            {legendOpen ? (
              <div className="fade-up w-64 border border-line-strong bg-paper p-4 shadow-[0_6px_20px_rgb(30_33_36/0.12)]">
                <div className="flex items-center justify-between">
                  <span className="eyebrow text-faint">{t.map.legend}</span>
                  <button onClick={() => setLegendOpen(false)} aria-label={t.nav.close} className="-me-1 text-muted hover:text-ink">
                    <CloseIcon size={16} />
                  </button>
                </div>
                <p className="mt-3 text-xs font-semibold">{t.map.archive}</p>
                <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-ink-2">
                  {(Object.keys(conditionColor) as Condition[]).map((c) => (
                    <li key={c} className="flex items-center gap-2">
                      <ConditionDot condition={c} className="size-2.5 ring-2 ring-paper outline outline-1 outline-line" />
                      {t.labels.condition[c]}
                    </li>
                  ))}
                </ul>
                <ul className="mt-3 space-y-1.5 border-t hairline pt-3 text-xs text-ink-2">
                  <li className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full border-2 border-paper bg-ink-2 outline outline-1 outline-line" /> {t.map.shapes.point}
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1 w-4 bg-ink-2" /> {t.map.shapes.line}
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-3 w-4 border border-dashed border-ink-2 bg-ink-2/15" /> {t.map.shapes.polygon}
                  </li>
                  {tags.length > 0 && (
                    <li className="flex items-center gap-2">
                      <span className="size-2.5 rounded-full border-2 border-sand bg-ink" /> {t.map.tagsLegend}
                    </li>
                  )}
                </ul>
                {details && (
                  <>
                    <p className="mt-3 border-t hairline pt-3 text-xs font-semibold">{t.map.reference}</p>
                    <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-ink-2">
                      {(Object.keys(t.labels.poi) as (keyof typeof t.labels.poi)[]).map((c) => (
                        <li key={c} className="flex items-center gap-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(poiSvg(c))}`} alt="" width={16} height={16} />
                          {t.labels.poi[c]}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => setLegendOpen(true)}
                className="flex h-9 items-center gap-2 border border-line-strong bg-paper px-3 text-xs font-medium shadow-[0_6px_20px_rgb(30_33_36/0.12)]"
              >
                <span className="flex -space-x-0.5 rtl:space-x-reverse">
                  {(["good", "at-risk", "damaged"] as Condition[]).map((c) => (
                    <ConditionDot key={c} condition={c} className="ring-2 ring-paper" />
                  ))}
                </span>
                {t.map.legend}
              </button>
            )}
          </div>
        )}

        {/* Selected site */}
        {selected && view === "map" && (
          <SiteInfoCard key={selected.id} site={selected} locale={locale} t={t} desktop={isDesktop} onClose={() => select(null)} />
        )}
        {selectedTag && view === "map" && <TagInfoCard key={selectedTag.id} tag={selectedTag} locale={locale} t={t} desktop={isDesktop} onClose={() => select(null)} />}

        {/* List view */}
        {view === "list" && (
          <div className={cn("thin-scrollbar absolute inset-0 z-10 overflow-y-auto bg-paper", !isDesktop && "pt-[116px]")}>
            <div className="px-4 pb-10 pt-4 sm:px-6 lg:px-8 lg:pt-8">
              {!isDesktop && <p className="mb-4 text-sm text-muted">{countLabel}</p>}
              <ul className="grid gap-x-5 gap-y-8 xs:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filtered.map((s) => (
                  <li key={s.id} className="group flex flex-col">
                    <Link href={`/${locale}/sites/${s.slug}`} className="img-zoom relative block aspect-[4/3] overflow-hidden bg-paper-3">
                      {s.cover ? <Image src={s.cover} alt={s.name} fill sizes="(min-width: 1280px) 25vw, (min-width: 480px) 45vw, 100vw" className="object-cover" quality={70} /> : <span className="hatch absolute inset-0" />}
                      <span className="absolute start-3 top-3 bg-paper/90 px-2 py-1 font-mono text-[0.6875rem] tracking-wider" dir="ltr">
                        {s.um_id}
                      </span>
                    </Link>
                    <p className="eyebrow mt-3 text-red">{t.labels.type[s.type]}</p>
                    <h2 className="display mt-1.5 text-xl">
                      <Link href={`/${locale}/sites/${s.slug}`} className="link-underline">
                        {s.name}
                      </Link>
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                      {s.locality} · <ConditionDot condition={s.condition} /> {t.labels.condition[s.condition]}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{s.summary}</p>
                    <button onClick={() => select(s.id)} className="eyebrow mt-3 inline-flex items-center gap-1.5 self-start text-ink hover:text-red">
                      <MapIcon size={14} /> {t.common.viewOnMap}
                    </button>
                  </li>
                ))}
              </ul>
              {filtered.length === 0 && <EmptyState t={t} onReset={() => setFilters(emptyFilters)} />}
            </div>
          </div>
        )}
      </div>

      {/* ---------- Mobile filter sheet ---------- */}
      {!isDesktop && sheetOpen && (
        <div className="fixed inset-0 z-[55] flex flex-col justify-end bg-ink/40" onClick={() => setSheetOpen(false)} role="dialog" aria-modal="true" aria-label={t.map.filters}>
          <div className="slide-up flex max-h-[88dvh] flex-col bg-paper" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b hairline px-4 py-3">
              <h2 className="font-serif text-xl">{t.map.filters}</h2>
              <button onClick={() => setSheetOpen(false)} className="grid size-10 place-items-center" aria-label={t.nav.close}>
                <CloseIcon />
              </button>
            </div>
            <div className="overflow-y-auto px-4 py-5">
              <Filters t={t} value={filters} onChange={setFilters} typeCounts={typeCounts} conditionCounts={conditionCounts} />
            </div>
            <div className="flex gap-3 border-t hairline px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
              <button onClick={() => setFilters({ ...emptyFilters, q: filters.q })} className="btn btn-outline flex-1 justify-center" disabled={nActive === 0}>
                {t.map.reset}
              </button>
              <button onClick={() => setSheetOpen(false)} className="btn btn-dark flex-[1.4] justify-center">
                {t.map.showResults} ({filtered.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SiteInfoCard({ site, locale, t, desktop, onClose }: { site: MapSite; locale: Locale; t: Dictionary; desktop: boolean; onClose: () => void }) {
  const profile = `/${locale}/sites/${site.slug}`;
  const relations = (
    [
      ["articles", t.nav.articles],
      ["publications", t.nav.publications],
      ["projects", t.nav.projects],
    ] as const
  ).map(([k, label]) => (
    <span key={k}>
      {label} <span className="tabular-nums text-faint">({site.counts[k]})</span>
    </span>
  ));

  if (desktop) {
    return (
      <article className="fade-up absolute end-4 top-4 z-30 flex max-h-[calc(100%-2rem)] w-[360px] flex-col overflow-hidden border border-line-strong bg-paper shadow-[0_18px_40px_-12px_rgb(30_33_36/0.35)]">
        <div className="relative aspect-[16/10] shrink-0 bg-paper-3">
          {site.cover ? <Image src={site.cover} alt={site.name} fill sizes="360px" className="object-cover" quality={70} /> : <span className="hatch absolute inset-0" />}
          <button onClick={onClose} className="absolute end-3 top-3 grid size-8 place-items-center bg-paper/95 hover:bg-paper" aria-label={t.nav.close}>
            <CloseIcon size={16} />
          </button>
        </div>
        <div className="thin-scrollbar overflow-y-auto p-5">
          <h2 className="display text-[1.625rem]">{site.name}</h2>
          <p className="mt-1.5 text-sm text-muted">
            {site.locality} · <span dir="ltr">{site.um_id}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip">{t.labels.type[site.type]}</span>
            <span className="chip">
              <ConditionDot condition={site.condition} />
              {t.labels.condition[site.condition]}
            </span>
          </div>
          {site.summary && <p className="mt-3.5 text-[0.9375rem] leading-relaxed text-ink-2">{site.summary}</p>}
          <Link href={profile} className="btn btn-dark group mt-5 w-full justify-center">
            {t.common.viewProfile} <ArrowIcon size={16} className="arrow" />
          </Link>
          <div className="mt-4 flex justify-between gap-2 border-t hairline pt-3 text-xs text-muted">{relations}</div>
        </div>
      </article>
    );
  }

  return (
    <article className="slide-up absolute inset-x-0 bottom-0 z-30 border-t border-line-strong bg-paper shadow-[0_-12px_30px_-10px_rgb(30_33_36/0.3)]">
      <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line-strong" aria-hidden />
      <div className="flex gap-3.5 p-4 pt-3">
        <div className="relative size-24 shrink-0 overflow-hidden bg-paper-3">
          {site.cover ? <Image src={site.cover} alt={site.name} fill sizes="96px" className="object-cover" quality={70} /> : <span className="hatch absolute inset-0" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="display text-[1.375rem] leading-tight">{site.name}</h2>
            <button onClick={onClose} className="-me-2 -mt-1.5 grid size-10 shrink-0 place-items-center text-muted" aria-label={t.nav.close}>
              <CloseIcon size={18} />
            </button>
          </div>
          <p className="mt-1 text-[0.8125rem] text-muted">
            {site.locality} · <span dir="ltr">{site.um_id}</span>
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-2">
            <span>{t.labels.type[site.type]}</span>
            <span className="text-line-strong">·</span>
            <span className="inline-flex items-center gap-1.5">
              <ConditionDot condition={site.condition} /> {t.labels.condition[site.condition]}
            </span>
          </p>
        </div>
      </div>
      {site.summary && <p className="line-clamp-2 px-4 text-sm leading-relaxed text-ink-2">{site.summary}</p>}
      <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <Link href={profile} className="btn btn-dark group w-full justify-center">
          {t.common.viewProfile} <ArrowIcon size={16} className="arrow" />
        </Link>
        <div className="mt-3 flex justify-between gap-2 text-[0.6875rem] text-muted">{relations}</div>
      </div>
    </article>
  );
}

function TagInfoCard({ tag, locale, t, desktop, onClose }: { tag: MapTag; locale: Locale; t: Dictionary; desktop: boolean; onClose: () => void }) {
  const href = `/${locale}/${tag.kind}/${tag.slug}`;
  const image = (sizes: string) =>
    tag.cover ? <Image src={tag.cover} alt={tag.title} fill sizes={sizes} className="object-cover" quality={70} /> : <span className="hatch absolute inset-0" />;
  return (
    <article
      className={cn(
        "z-30 border-line-strong bg-paper",
        desktop
          ? "fade-up absolute end-4 top-4 w-[360px] border shadow-[0_18px_40px_-12px_rgb(30_33_36/0.35)]"
          : "slide-up absolute inset-x-0 bottom-0 border-t pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-10px_rgb(30_33_36/0.3)]",
      )}
    >
      {desktop && <div className="relative aspect-[16/10] bg-paper-3">{image("360px")}</div>}
      <div className={cn("flex gap-3.5", desktop ? "p-5" : "p-4")}>
        {!desktop && <div className="relative size-20 shrink-0 overflow-hidden bg-paper-3">{image("80px")}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="eyebrow text-red">{t.map.tagKind[tag.kind]}</p>
            <button onClick={onClose} className="-me-2 -mt-2 grid size-9 shrink-0 place-items-center text-muted hover:text-ink" aria-label={t.nav.close}>
              <CloseIcon size={16} />
            </button>
          </div>
          <h2 className={cn("display mt-1.5 leading-tight", desktop ? "text-[1.5rem]" : "text-[1.25rem]")}>{tag.title}</h2>
          {tag.summary && <p className={cn("mt-2 leading-relaxed text-ink-2", desktop ? "text-[0.9375rem]" : "line-clamp-2 text-sm")}>{tag.summary}</p>}
        </div>
      </div>
      <div className={desktop ? "px-5 pb-5" : "px-4"}>
        <Link href={href} className="btn btn-dark group w-full justify-center">
          {t.map.openTag[tag.kind]} <ArrowIcon size={16} className="arrow" />
        </Link>
      </div>
    </article>
  );
}

function MapBtn({ label, onClick, aria }: { label: React.ReactNode; onClick: () => void; aria: string }) {
  return (
    <button onClick={onClick} aria-label={aria} title={aria} className="grid size-10 place-items-center border-b hairline text-lg text-ink-2 last:border-0 hover:bg-paper-2">
      {label}
    </button>
  );
}

function EmptyState({ t, onReset }: { t: Dictionary; onReset: () => void }) {
  return (
    <div className="px-3 py-10 text-center">
      <p className="text-muted">{t.common.noResults}</p>
      <button onClick={onReset} className="eyebrow mt-3 text-rust hover:underline">
        {t.common.clearFilters}
      </button>
    </div>
  );
}

function countBy<T>(rows: T[], key: (r: T) => string) {
  const out: Record<string, number> = {};
  for (const r of rows) out[key(r)] = (out[key(r)] ?? 0) + 1;
  return out;
}
