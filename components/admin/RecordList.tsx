"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ContentTable } from "@/types/content";
import type { StatusRow } from "@/types/database.types";
import { listRecords, type ListItem } from "@/lib/admin/api";
import { editHref, newHref, tableLabel, titleField } from "@/lib/admin/defaults";
import { allDrafts } from "@/lib/admin/localStore";
import { cn, normalize } from "@/lib/utils";
import { StatusBadge } from "./fields";
import { useListSearch } from "./AdminShell";

type Row = ListItem & { unsynced?: boolean };
const tabs: (StatusRow | "all")[] = ["all", "draft", "published"];

/** Records from the database, merged with work that so far exists only on this device. */
export default function RecordList({ table }: { table: ContentTable }) {
  const labels = tableLabel[table];
  const [items, setItems] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<StatusRow | "all">("all");
  // Shared with the search in the top bar
  const { query, setQuery } = useListSearch();

  useEffect(() => {
    (async () => {
      const tf = titleField[table];
      const local = (await allDrafts().catch(() => [])).filter((d) => d.table === table && !d.synced);
      let online: ListItem[] = [];
      try {
        online = await listRecords(table);
      } catch (e) {
        setError(`Could not reach the database (${(e as Error).message}). Showing work saved on this computer.`);
      }
      const merged: Row[] = online.map((i) => ({ ...i, unsynced: local.some((d) => d.id === i.id) }));
      for (const d of local) {
        if (merged.some((m) => m.id === d.id)) continue;
        const r = d.row as unknown as Record<string, string>;
        merged.unshift({ id: d.id, table, slug: r.slug, status: "draft", updated_at: new Date(d.savedAt).toISOString(), title_en: r[`${tf}_en`] ?? "", title_ar: r[`${tf}_ar`] ?? "", ref: r.urban_makhzan_id, unsynced: true });
      }
      setItems(merged);
    })();
  }, [table]);

  const filtered = useMemo(() => {
    const n = normalize(query.trim());
    return (items ?? []).filter((i) => (tab === "all" || i.status === tab) && (!n || normalize(`${i.title_en} ${i.title_ar} ${i.ref ?? ""} ${i.slug}`).includes(n)));
  }, [items, tab, query]);

  const count = (s: StatusRow | "all") => (items ?? []).filter((i) => s === "all" || i.status === s).length;
  const deviceBadge = <span className="border border-[#c48a2c] px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-[#8a5f17]">On this computer</span>;

  return (
    <div className="px-4 py-8 sm:px-6 sm:py-10 xl:px-10">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2.5 text-muted">
              <span className="size-1.5 rounded-full bg-red" aria-hidden />
              Write · Publish · Connect
            </p>
            <h1 className="display mt-3 text-[2.75rem]">{labels.many}</h1>
            <span className="accent-rule mt-4" />
          </div>
          <Link href={newHref(table)} className="btn btn-dark">
            + New {labels.one.toLowerCase()}
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex overflow-x-auto rounded-full border border-line-strong bg-card">
            {tabs.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("h-9 shrink-0 px-3 text-sm capitalize", tab === t ? "bg-ink text-paper" : "hover:bg-paper-2")}>
                {t === "draft" ? "Drafts" : t} <span className="text-xs opacity-60">{items ? count(t) : ""}</span>
              </button>
            ))}
          </div>
          {/* Phones only: on larger screens the search is in the top bar */}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${labels.many.toLowerCase()}…`} className="h-10 w-full rounded-full border border-line-strong bg-card px-4 text-sm outline-none focus:border-ink sm:w-72 lg:hidden" />
        </div>

        {error && <p className="mt-6 border-s-2 border-[#c48a2c] bg-paper px-4 py-3 text-sm text-ink-2">{error}</p>}
        {!items && <p className="mt-10 text-sm text-muted">Loading…</p>}

        {items && filtered.length === 0 && (
          <div className="hatch mt-6 border border-line bg-paper px-6 py-12 text-center">
            <p className="font-serif text-2xl">{items.length === 0 ? `No ${labels.many.toLowerCase()} yet` : "Nothing matches"}</p>
            {items.length === 0 && (
              <Link href={newHref(table)} className="btn btn-dark mt-5">
                Create the first one
              </Link>
            )}
          </div>
        )}

        {filtered.length > 0 && (
          <>
            <table className="mt-6 hidden w-full overflow-hidden rounded-md border border-line bg-card text-sm md:table">
              <thead className="eyebrow border-b border-line !text-[0.625rem] text-faint">
                <tr>
                  {table === "sites" && <th className="px-4 py-3 text-start font-semibold">Ref.</th>}
                  <th className="px-4 py-3 text-start font-semibold">Title</th>
                  <th className="px-4 py-3 text-start font-semibold">Status</th>
                  <th className="px-4 py-3 text-start font-semibold">Updated</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((i) => (
                  <tr key={i.id} className="group hover:bg-paper-2">
                    {table === "sites" && <td className="px-4 py-3 font-mono text-xs">{i.ref}</td>}
                    <td className="px-4 py-3">
                      <Link href={editHref(table, i.id)} className="block">
                        <span className="font-serif text-[1.0625rem] group-hover:underline">{i.title_en || <span className="text-faint">(no English title)</span>}</span>
                        {i.title_ar && (
                          <span className="ms-3 font-[family-name:var(--font-plex-ar)] text-muted" dir="rtl">
                            {i.title_ar}
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap gap-1.5">
                        <StatusBadge status={i.status} />
                        {i.unsynced && deviceBadge}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{new Date(i.updated_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center justify-end gap-2">
                        {i.status === "published" && (
                          <a href={`/en/${table}/${i.slug}`} target="_blank" rel="noreferrer" className="text-xs text-muted underline-offset-4 hover:text-ink hover:underline">
                            View ↗
                          </a>
                        )}
                        <Link href={editHref(table, i.id)} className="btn btn-outline !min-h-8 !px-3.5 !py-1 text-xs hover:!border-red hover:!bg-red">
                          Edit
                        </Link>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="mt-6 divide-y divide-line overflow-hidden rounded-md border border-line bg-card md:hidden">
              {filtered.map((i) => (
                <li key={i.id}>
                  <Link href={editHref(table, i.id)} className="block px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-medium">{i.title_en || i.title_ar || "(untitled)"}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={i.status} />
                        <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-xs">Edit</span>
                      </span>
                    </div>
                    {i.title_ar && i.title_en && (
                      <p className="mt-0.5 font-[family-name:var(--font-plex-ar)] text-sm text-muted" dir="rtl">
                        {i.title_ar}
                      </p>
                    )}
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-faint">
                      {i.ref && <span className="font-mono">{i.ref}</span>}
                      {new Date(i.updated_at).toLocaleDateString()}
                      {i.unsynced && deviceBadge}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
