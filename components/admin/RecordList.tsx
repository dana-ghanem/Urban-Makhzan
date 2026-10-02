"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ContentTable } from "@/types/content";
import type { StatusRow } from "@/types/database.types";
import { listRecords, type ListItem } from "@/lib/admin/api";
import { tableLabel } from "@/lib/admin/defaults";
import { cn, normalize } from "@/lib/utils";
import { StatusBadge } from "./fields";

const tabs: (StatusRow | "all")[] = ["all", "draft", "review", "published"];

export default function RecordList({ table }: { table: ContentTable }) {
  const labels = tableLabel[table];
  const [items, setItems] = useState<ListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<StatusRow | "all">("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    listRecords(table)
      .then(setItems)
      .catch((e) => setError((e as Error).message));
  }, [table]);

  const filtered = useMemo(() => {
    const n = normalize(query.trim());
    return (items ?? []).filter((i) => (tab === "all" || i.status === tab) && (!n || normalize(`${i.title_en} ${i.title_ar} ${i.ref ?? ""} ${i.slug}`).includes(n)));
  }, [items, tab, query]);

  const count = (s: StatusRow | "all") => (items ?? []).filter((i) => s === "all" || i.status === s).length;

  return (
    <div className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="display text-4xl">{labels.many}</h1>
          <Link href={`/admin/${table}/new`} className="btn btn-dark">
            + New {labels.one.toLowerCase()}
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="no-scrollbar flex overflow-x-auto border border-line-strong bg-paper">
            {tabs.map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("h-9 shrink-0 px-3 text-sm capitalize", tab === t ? "bg-ink text-paper" : "hover:bg-paper-2")}>
                {t} <span className="text-xs opacity-60">{items ? count(t) : ""}</span>
              </button>
            ))}
          </div>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${labels.many.toLowerCase()}…`} className="h-10 w-full border border-line-strong bg-paper px-3 text-sm outline-none focus:border-ink sm:w-72" />
        </div>

        {error && <p className="mt-6 text-rust">{error}</p>}
        {!items && !error && <p className="mt-10 text-sm text-muted">Loading…</p>}

        {items && filtered.length === 0 && (
          <div className="hatch mt-6 border border-line bg-paper px-6 py-12 text-center">
            <p className="font-serif text-2xl">{items.length === 0 ? `No ${labels.many.toLowerCase()} yet` : "Nothing matches"}</p>
            {items.length === 0 && (
              <Link href={`/admin/${table}/new`} className="btn btn-dark mt-5">
                Create the first one
              </Link>
            )}
          </div>
        )}

        {filtered.length > 0 && (
          <>
            {/* Desktop table */}
            <table className="mt-6 hidden w-full border border-line bg-paper text-sm md:table">
              <thead className="border-b border-line text-start text-xs uppercase tracking-wider text-faint">
                <tr>
                  {table === "sites" && <th className="px-4 py-3 text-start font-semibold">Ref.</th>}
                  <th className="px-4 py-3 text-start font-semibold">Title</th>
                  <th className="px-4 py-3 text-start font-semibold">Status</th>
                  <th className="px-4 py-3 text-start font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((i) => (
                  <tr key={i.id} className="group cursor-pointer hover:bg-paper-2">
                    {table === "sites" && <td className="px-4 py-3 font-mono text-xs">{i.ref}</td>}
                    <td className="px-4 py-3">
                      <Link href={`/admin/${table}/${i.id}`} className="block">
                        <span className="font-medium group-hover:underline">{i.title_en || <span className="text-faint">(no English title)</span>}</span>
                        {i.title_ar && (
                          <span className="ms-3 font-[family-name:var(--font-plex-ar)] text-muted" dir="rtl">
                            {i.title_ar}
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={i.status} />
                    </td>
                    <td className="px-4 py-3 text-muted">{new Date(i.updated_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <ul className="mt-6 divide-y divide-line border border-line bg-paper md:hidden">
              {filtered.map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/${table}/${i.id}`} className="block px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-medium">{i.title_en || i.title_ar || "(untitled)"}</span>
                      <StatusBadge status={i.status} className="shrink-0" />
                    </div>
                    {i.title_ar && i.title_en && (
                      <p className="mt-0.5 font-[family-name:var(--font-plex-ar)] text-sm text-muted" dir="rtl">
                        {i.title_ar}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-faint">
                      {i.ref && <span className="me-2 font-mono">{i.ref}</span>}
                      {new Date(i.updated_at).toLocaleDateString()}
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
