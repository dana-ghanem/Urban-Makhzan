"use client";

import { useEffect, useMemo, useState } from "react";
import type { ContentTable } from "@/types/content";
import { listAll, type LinkRef, type ListItem } from "@/lib/admin/api";
import { tableLabel } from "@/lib/admin/defaults";
import { normalize } from "@/lib/utils";
import { StatusBadge } from "./fields";

/**
 * Connect this record to others (related_links). Links work both ways: a site
 * linked from an article also lists that article on its own page.
 */
export default function RelatedPicker({ table, selfId, value, onChange }: { table: ContentTable; selfId: string; value: LinkRef[]; onChange: (v: LinkRef[]) => void }) {
  const [all, setAll] = useState<ListItem[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    listAll().then(setAll).catch(() => {});
  }, []);

  const key = (r: { table: string; id: string }) => `${r.table}:${r.id}`;
  const selected = new Set(value.map(key));
  const byKey = new Map(all.map((i) => [key(i), i]));

  const results = useMemo(() => {
    const n = normalize(query.trim());
    if (!n) return [];
    return all.filter((i) => !(i.table === table && i.id === selfId) && !selected.has(key(i)) && normalize(`${i.title_en} ${i.title_ar} ${i.ref ?? ""}`).includes(n)).slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, all, value]);

  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <ul className="divide-y divide-line border border-line">
          {value.map((v) => {
            const item = byKey.get(key(v));
            return (
              <li key={key(v)} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="w-24 shrink-0 text-xs uppercase tracking-wider text-faint">{tableLabel[v.table].one}</span>
                <span className="min-w-0 flex-1 truncate" dir="auto">
                  {item ? item.title_en || item.title_ar : "…"}
                </span>
                {item && <StatusBadge status={item.status} />}
                <button type="button" onClick={() => onChange(value.filter((x) => key(x) !== key(v)))} className="text-xs text-rust underline">
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">No related content yet.</p>
      )}

      <div className="relative">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sites, articles, publications, projects to link…" className="h-10 w-full border border-line-strong bg-paper px-3 text-sm outline-none focus:border-ink" />
        {results.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-20 max-h-72 overflow-y-auto border border-line-strong bg-paper shadow-lg">
            {results.map((r) => (
              <li key={key(r)}>
                <button
                  type="button"
                  onClick={() => {
                    onChange([...value, { table: r.table, id: r.id }]);
                    setQuery("");
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2 text-start text-sm hover:bg-paper-2"
                >
                  <span className="w-24 shrink-0 text-xs uppercase tracking-wider text-faint">{tableLabel[r.table].one}</span>
                  <span className="min-w-0 flex-1 truncate" dir="auto">
                    {r.title_en || r.title_ar}
                  </span>
                  <StatusBadge status={r.status} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-faint">Only published records appear on the website; drafts can be linked in advance.</p>
    </div>
  );
}
