"use client";

import { useEffect, useMemo, useState } from "react";
import type { ContentTable } from "@/types/content";
import { db } from "@/lib/admin/api";
import { cn } from "@/lib/utils";
import Image from "next/image";

type Overview = { views: number; visitors: number; arabic: number; mobile: number };
type TopRow = { kind: string; slug: string | null; path: string; views: number; visitors: number };
type HeatRow = { dow: number; hour: number; views: number };
type DayRow = { day: string; views: number; visitors: number };

const PERIODS = [7, 30, 90] as const;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MIN_FOR_ADVICE = 50;

const pageName: Record<string, string> = {
  home: "Home page",
  map: "Map",
  sites: "Heritage sites",
  articles: "Articles",
  publications: "Publications",
  projects: "Projects",
  about: "About",
  other: "Other page",
};
const titleCol: Record<string, { table: ContentTable | "sites_view"; col: string }> = {
  sites: { table: "sites", col: "name_en" },
  articles: { table: "articles", col: "title_en" },
  publications: { table: "publications", col: "title_en" },
  projects: { table: "projects", col: "title_en" },
};

/** One hue, light to dark: the more visits, the darker the cell. */
const shade = (t: number) => (t <= 0 ? "#e9e4da" : `color-mix(in oklab, #111111 ${Math.round(14 + t * 86)}%, #e9e4da)`);
const hh = (h: number) => `${String(((h % 24) + 24) % 24).padStart(2, "0")}:00`;
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/**
 * Visitor analytics for the dashboard: what is read most and when visitors
 * come (Beirut time), with a suggested time to publish.
 */
export default function Analytics() {
  const [days, setDays] = useState<(typeof PERIODS)[number]>(30);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [top, setTop] = useState<(TopRow & { title: string; href: string })[]>([]);
  const [heat, setHeat] = useState<HeatRow[]>([]);
  const [daily, setDaily] = useState<DayRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [asTable, setAsTable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const client = db();
        const [o, t, h, d] = await Promise.all([
          client.rpc("analytics_overview", { p_days: days }),
          client.rpc("analytics_top_pages", { p_days: days, p_limit: 10 }),
          client.rpc("analytics_heatmap", { p_days: days }),
          client.rpc("analytics_daily", { p_days: days }),
        ]);
        const failed = [o, t, h, d].find((r) => r.error);
        if (failed?.error) throw new Error(failed.error.message);
        const rows = (t.data ?? []) as TopRow[];
        // Resolve titles of individual pages.
        const titles = new Map<string, string>();
        for (const kind of Object.keys(titleCol)) {
          const slugs = rows.filter((r) => r.kind === kind && r.slug).map((r) => r.slug!);
          if (!slugs.length) continue;
          const { table, col } = titleCol[kind];
          const { data } = await client.from(table).select(`slug, ${col}`).in("slug", slugs);
          for (const rec of (data ?? []) as unknown as Record<string, string>[]) titles.set(`${kind}/${rec.slug}`, rec[col]);
        }
        if (cancelled) return;
        setOverview(o.data as Overview);
        setTop(
          rows.map((r) => ({
            ...r,
            views: Number(r.views),
            visitors: Number(r.visitors),
            title: r.slug ? (titles.get(`${r.kind}/${r.slug}`) ?? r.slug) : pageName[r.kind] ?? r.path,
            href: r.path,
          })),
        );
        setHeat(((h.data ?? []) as HeatRow[]).map((x) => ({ ...x, views: Number(x.views) })));
        setDaily(((d.data ?? []) as DayRow[]).map((x) => ({ ...x, views: Number(x.views), visitors: Number(x.visitors) })));
        setError(null);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [days]);

  /* Heatmap grid and the best time to post */
  const grid = useMemo(() => {
    const g = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
    for (const c of heat) if (c.dow >= 1 && c.dow <= 7) g[c.dow - 1][c.hour] = c.views;
    return g;
  }, [heat]);
  const maxCell = Math.max(0, ...grid.flat());
  const total = grid.flat().reduce((a, b) => a + b, 0);
  const advice = useMemo(() => {
    if (total < MIN_FOR_ADVICE) return null;
    let best = { d: 0, h: 0, v: -1 };
    grid.forEach((row, d) => row.forEach((v, h) => v > best.v && (best = { d, h, v })));
    const byDay = grid.map((row) => row.reduce((a, b) => a + b, 0));
    const byHour = Array.from({ length: 24 }, (_, h) => grid.reduce((a, row) => a + row[h], 0));
    const bestDay = byDay.indexOf(Math.max(...byDay));
    const bestHour = byHour.indexOf(Math.max(...byHour));
    return { peakDay: DAYS[best.d], peakHour: best.h, bestDay: DAYS[bestDay], bestHour };
  }, [grid, total]);

  const maxDay = Math.max(1, ...daily.map((d) => d.views));
  const maxTop = Math.max(1, ...top.map((t) => t.views));
  // The most read item of each kind, from the most visited list.
  const topByKind = (["articles", "publications", "projects", "sites"] as const).map((kind) => ({ kind, item: top.find((t) => t.kind === kind && t.slug) }));

  if (error) {
    const missing = /analytics_|page_views|function|schema cache/i.test(error);
    return (
      <section className="card p-6 text-sm">
        <h2 className="eyebrow text-ink">Visitors</h2>
        <p className="mt-2 text-muted">{missing ? "Analytics is not set up yet: run supabase/upgrade-analytics.sql once in Supabase → SQL Editor." : `Could not load analytics (${error}).`}</p>
      </section>
    );
  }

  const kpis = [
    { label: "Page views", value: overview?.views ?? 0, unit: "", icon: EyeIcon },
    { label: "Visitors", value: overview?.visitors ?? 0, unit: "", icon: PeopleIcon },
    { label: "Read in Arabic", value: pct(overview?.arabic ?? 0, overview?.views ?? 0), unit: "%", icon: LangIcon },
    { label: "On phones", value: pct(overview?.mobile ?? 0, overview?.views ?? 0), unit: "%", icon: PhoneIcon },
  ];

  return (
    <section className="space-y-4" onMouseLeave={() => setTip(null)}>
      <header className="flex flex-wrap items-end justify-between gap-3 pt-4">
        <div>
          <h2 className="display text-[2rem]">Visitors</h2>
          <span className="accent-rule mt-3" />
          <p className="mt-3 text-xs text-muted">Public website only · times in Beirut time · your own visits as admin are not counted</p>
        </div>
        <div className="flex overflow-hidden rounded-full border border-line-strong" role="tablist" aria-label="Period">
          {PERIODS.map((p) => (
            <button key={p} role="tab" aria-selected={days === p} onClick={() => setDays(p)} className={cn("h-9 px-4 text-[0.8125rem]", days === p ? "bg-ink text-paper" : "hover:bg-paper-2")}>
              {p} days
            </button>
          ))}
        </div>
      </header>

      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map(({ label, value, unit, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-paper">
              <Icon />
            </span>
            <span className="min-w-0">
              <span className="eyebrow block !text-[0.625rem] text-muted">{label}</span>
              <span className="num mt-1.5 block text-[1.875rem]">
                {overview ? Number(value).toLocaleString() : "…"}
                {overview && unit}
              </span>
            </span>
          </div>
        ))}
      </div>

      {/* Best time to post */}
      <div className="relative overflow-hidden rounded-md border hairline bg-paper-2 px-6 py-5 sm:px-8">
        <div className="pointer-events-none absolute inset-y-0 end-0 hidden w-56 sm:block" aria-hidden>
          <Image src="/dashboard/olive-branch.png" alt="" fill sizes="224px" quality={80} className="object-cover mix-blend-multiply [mask-image:linear-gradient(to_right,transparent,black_45%)] rtl:[mask-image:linear-gradient(to_left,transparent,black_45%)]" />
        </div>
        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 sm:pe-48">
          <p className="eyebrow flex shrink-0 items-center gap-2.5 text-ink">
            <ClockIcon />
            Best time to post
          </p>
          {advice ? (
            <p className="min-w-0 flex-1 text-[0.9375rem] leading-relaxed text-ink-2">
              Visitors are most active on <strong className="font-serif text-[1.125rem] font-medium text-ink">{advice.peakDay}s around {hh(advice.peakHour)}</strong>. Publish around{" "}
              <strong className="font-serif text-[1.125rem] font-medium text-red">{hh(advice.peakHour - 1)}</strong> that day so new content is up when they arrive.
              <span className="text-muted">
                {" "}
                Busiest day overall: {advice.bestDay}. Busiest hour overall: {hh(advice.bestHour)}.
              </span>
            </p>
          ) : (
            <p className="min-w-0 flex-1 text-sm text-muted">
              Not enough visits yet to recommend a time ({total} of {MIN_FOR_ADVICE} needed in this period). It appears automatically once the website has had some traffic.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Most visited */}
        <div className="card p-5 sm:p-6">
          <h3 className="eyebrow text-ink">Most visited</h3>
          {top.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No visits recorded in this period yet.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {top.map((t, i) => (
                <li key={`${t.kind}/${t.slug ?? ""}`} className="text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <a href={t.href} target="_blank" rel="noreferrer" className="min-w-0 truncate hover:underline" dir="auto">
                      <span className="me-2 text-faint tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      {t.title}
                      {t.slug && <span className="ms-2 text-xs text-faint">{pageName[t.kind]}</span>}
                    </a>
                    <span className="shrink-0 tabular-nums text-ink-2">{t.views.toLocaleString()}</span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-paper-2" aria-hidden>
                    <div className={cn("h-full rounded-full", i === 0 ? "bg-red" : "bg-ink")} style={{ width: `${(t.views / maxTop) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Visits per day */}
        <div className="card p-5 sm:p-6">
          <h3 className="eyebrow text-ink">Page views per day</h3>
          {daily.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No visits recorded in this period yet.</p>
          ) : (
            <div className="mt-5">
              <div className="flex h-44 items-end gap-[3px] border-b border-line-strong">
                {daily.map((d) => (
                  <div
                    key={d.day}
                    className="flex h-full flex-1 items-end"
                    onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, text: `${new Date(d.day).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })} · ${d.views} views · ${d.visitors} visitors` })}
                  >
                    <div className={cn("w-full rounded-t-[3px] transition-colors hover:bg-red", d.views === maxDay ? "bg-red" : "bg-ink")} style={{ height: `${Math.max(2, (d.views / maxDay) * 100)}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex justify-between text-[0.6875rem] text-faint">
                <span>{new Date(daily[0].day).toLocaleDateString([], { day: "numeric", month: "short" })}</span>
                <span>{new Date(daily[daily.length - 1].day).toLocaleDateString([], { day: "numeric", month: "short" })}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* When visitors come */}
        <div className="card min-w-0 p-5 sm:p-6 xl:col-span-12 2xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="eyebrow text-ink">When visitors come (Beirut time)</h3>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                fewer
                <span className="flex gap-[2px]">
                  {[0.05, 0.3, 0.55, 0.8, 1].map((t) => (
                    <span key={t} className="size-3 rounded-[2px]" style={{ background: shade(t) }} />
                  ))}
                </span>
                more
              </span>
              <button onClick={() => setAsTable((v) => !v)} className="underline hover:text-ink">
                {asTable ? "Show chart" : "Show as table"}
              </button>
            </div>
          </div>

          {asTable ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead>
                  <tr>
                    <th className="p-1 text-start font-semibold">Day</th>
                    {Array.from({ length: 24 }, (_, h) => (
                      <th key={h} className="p-1 font-normal text-faint">
                        {String(h).padStart(2, "0")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grid.map((row, d) => (
                    <tr key={d} className="border-t border-line">
                      <th className="p-1 text-start font-normal">{DAYS[d]}</th>
                      {row.map((v, h) => (
                        <td key={h} className="p-1 text-center text-ink-2">
                          {v || ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <div className="grid min-w-[540px] grid-cols-[3rem_repeat(24,minmax(0,1fr))] gap-[2px]" role="img" aria-label="Visits by day of week and hour, Beirut time">
                <span />
                {Array.from({ length: 24 }, (_, h) => (
                  <span key={h} className="text-center text-[0.625rem] text-faint">
                    {h % 3 === 0 ? String(h).padStart(2, "0") : ""}
                  </span>
                ))}
                {grid.map((row, d) => (
                  <div key={d} className="contents">
                    <span className="pe-2 text-end text-xs leading-6 text-muted">{DAYS[d].slice(0, 3)}</span>
                    {row.map((v, h) => (
                      <span
                        key={h}
                        className="h-6 rounded-[3px] hover:ring-2 hover:ring-red"
                        style={{ background: shade(maxCell ? v / maxCell : 0) }}
                        onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, text: `${DAYS[d]} ${hh(h)} to ${hh(h + 1)} · ${v} view${v === 1 ? "" : "s"}` })}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top content by type */}
        <div className="card p-5 sm:p-6 xl:col-span-7 2xl:col-span-3">
          <h3 className="eyebrow text-ink">Top content</h3>
          <ul className="mt-4 divide-y divide-line">
            {topByKind.map(({ kind, item }) => (
              <li key={kind} className="flex items-center gap-3 py-3">
                <span className="relative h-8 w-11 shrink-0 overflow-hidden rounded-[3px] bg-paper-2" aria-hidden>
                  <Image src={`/dashboard/thumb-${kind}.png`} alt="" fill sizes="44px" quality={80} className="object-cover grayscale" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="eyebrow block !text-[0.625rem] text-faint">{pageName[kind]}</span>
                  {item ? (
                    <a href={item.href} target="_blank" rel="noreferrer" className="mt-0.5 block truncate font-serif text-[1.0625rem] hover:underline" dir="auto">
                      {item.title}
                    </a>
                  ) : (
                    <span className="mt-0.5 block text-sm text-faint">No visits yet</span>
                  )}
                </span>
                {item && <span className="shrink-0 text-sm tabular-nums text-ink-2">{item.views.toLocaleString()}</span>}
              </li>
            ))}
          </ul>
        </div>

        {/* From the dashboard design: the coast and old town, with its line */}
        <div className="relative min-h-52 overflow-hidden rounded-md bg-ink xl:col-span-5 2xl:col-span-3" aria-hidden>
          <Image src="/dashboard/heritage-card.png" alt="" fill sizes="(min-width: 1536px) 22vw, (min-width: 1280px) 30vw, 90vw" quality={80} className="object-cover" />
        </div>
      </div>

      {tip && (
        <div className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-full rounded-[3px] bg-ink px-2.5 py-1.5 text-xs text-paper shadow-lg" style={{ left: tip.x, top: tip.y - 10 }}>
          {tip.text}
        </div>
      )}
    </section>
  );
}

const icon = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
function EyeIcon() {
  return (
    <svg {...icon}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function PeopleIcon() {
  return (
    <svg {...icon}>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M2.5 19.5c.8-3.4 3.3-5.5 6.5-5.5s5.7 2.1 6.5 5.5M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.4c1.8.8 3 2.6 3.5 5.1" />
    </svg>
  );
}
function LangIcon() {
  return (
    <svg {...icon}>
      <path d="M4 5.5h9M8.5 3.5v2M11 5.5c-1 4.5-3.5 7.5-7 9M6.5 9.5c1.2 2 3 3.6 5 4.5M13 20.5l4-9 4 9M14.5 17.5h5" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg {...icon}>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2" />
      <path d="M10.5 18.5h3" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg {...icon} width={18} height={18}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}
