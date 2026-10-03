"use client";

import { useEffect, useMemo, useState } from "react";
import type { ContentTable } from "@/types/content";
import { db } from "@/lib/admin/api";
import { cn } from "@/lib/utils";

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

/** One hue, light to dark: the more visits, the darker the olive. */
const shade = (t: number) => (t <= 0 ? "#efece4" : `color-mix(in oklab, #4a5140 ${Math.round(18 + t * 82)}%, #ece8dc)`);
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

  if (error) {
    const missing = /analytics_|page_views|function|schema cache/i.test(error);
    return (
      <section className="border border-line bg-paper p-5 text-sm">
        <h2 className="font-semibold">Visitors</h2>
        <p className="mt-2 text-muted">{missing ? "Analytics is not set up yet: run supabase/upgrade-analytics.sql once in Supabase → SQL Editor." : `Could not load analytics (${error}).`}</p>
      </section>
    );
  }

  return (
    <section className="border border-line bg-paper" onMouseLeave={() => setTip(null)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div>
          <h2 className="text-sm font-semibold">Visitors</h2>
          <p className="text-xs text-muted">Public website only · times in Beirut time · your own visits as admin are not counted</p>
        </div>
        <div className="flex border border-line-strong" role="tablist" aria-label="Period">
          {PERIODS.map((p) => (
            <button key={p} role="tab" aria-selected={days === p} onClick={() => setDays(p)} className={cn("h-8 px-3 text-sm", days === p ? "bg-ink text-paper" : "hover:bg-paper-2")}>
              {p} days
            </button>
          ))}
        </div>
      </header>

      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
        {[
          ["Page views", overview?.views ?? 0, ""],
          ["Visitors", overview?.visitors ?? 0, ""],
          ["Read in Arabic", pct(overview?.arabic ?? 0, overview?.views ?? 0), "%"],
          ["On phones", pct(overview?.mobile ?? 0, overview?.views ?? 0), "%"],
        ].map(([label, value, unit]) => (
          <div key={label as string} className="bg-paper px-5 py-4">
            <p className="text-xs text-muted">{label}</p>
            <p className="display mt-1 text-3xl tabular-nums">
              {overview ? Number(value).toLocaleString() : "…"}
              {overview && unit}
            </p>
          </div>
        ))}
      </div>

      {/* Best time to post */}
      <div className="border-t border-line bg-paper-2/60 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-2">Best time to post</p>
        {advice ? (
          <p className="mt-1 text-[0.9375rem] leading-relaxed">
            Visitors are most active on <strong>{advice.peakDay}s around {hh(advice.peakHour)}</strong>. Publish around <strong>{hh(advice.peakHour - 1)}</strong> that day so new content is up when they arrive.
            <span className="text-muted">
              {" "}
              Busiest day overall: {advice.bestDay}. Busiest hour overall: {hh(advice.bestHour)}.
            </span>
          </p>
        ) : (
          <p className="mt-1 text-sm text-muted">
            Not enough visits yet to recommend a time ({total} of {MIN_FOR_ADVICE} needed in this period). It appears automatically once the website has had some traffic.
          </p>
        )}
      </div>

      <div className="grid gap-px bg-line xl:grid-cols-2">
        {/* Most visited */}
        <div className="bg-paper p-5">
          <h3 className="text-sm font-semibold">Most visited</h3>
          {top.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No visits recorded in this period yet.</p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {top.map((t, i) => (
                <li key={`${t.kind}/${t.slug ?? ""}`} className="text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <a href={t.href} target="_blank" rel="noreferrer" className="min-w-0 truncate hover:underline" dir="auto">
                      <span className="me-2 text-faint tabular-nums">{i + 1}.</span>
                      {t.title}
                      {t.slug && <span className="ms-2 text-xs text-faint">{pageName[t.kind]}</span>}
                    </a>
                    <span className="shrink-0 tabular-nums text-ink-2">{t.views.toLocaleString()}</span>
                  </div>
                  <div className="mt-1 h-1.5 bg-paper-2" aria-hidden>
                    <div className="h-full rounded-e-sm bg-olive" style={{ width: `${(t.views / maxTop) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Visits per day */}
        <div className="bg-paper p-5">
          <h3 className="text-sm font-semibold">Page views per day</h3>
          {daily.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No visits recorded in this period yet.</p>
          ) : (
            <div className="mt-4">
              <div className="flex h-40 items-end gap-[2px] border-b border-line-strong">
                {daily.map((d) => (
                  <div
                    key={d.day}
                    className="flex h-full flex-1 items-end"
                    onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, text: `${new Date(d.day).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })} · ${d.views} views · ${d.visitors} visitors` })}
                  >
                    <div className="w-full rounded-t-[4px] bg-olive transition-opacity hover:opacity-80" style={{ height: `${Math.max(2, (d.views / maxDay) * 100)}%` }} />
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

      {/* When visitors come */}
      <div className="border-t border-line p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">When visitors come (Beirut time)</h3>
          <div className="flex items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              fewer
              <span className="flex">
                {[0.05, 0.3, 0.55, 0.8, 1].map((t) => (
                  <span key={t} className="size-3" style={{ background: shade(t) }} />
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
          <div className="mt-3 overflow-x-auto">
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
          <div className="mt-3 overflow-x-auto">
            <div className="grid min-w-[640px] grid-cols-[3rem_repeat(24,minmax(0,1fr))] gap-[2px]" role="img" aria-label="Visits by day of week and hour, Beirut time">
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
                      className="h-6 rounded-[2px] hover:ring-2 hover:ring-ink"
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

      {tip && (
        <div className="pointer-events-none fixed z-[70] -translate-x-1/2 -translate-y-full bg-ink px-2.5 py-1.5 text-xs text-paper shadow-lg" style={{ left: tip.x, top: tip.y - 10 }}>
          {tip.text}
        </div>
      )}
    </section>
  );
}
