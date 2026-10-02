"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ContentTable } from "@/types/content";
import { listAll, TABLES, type ListItem } from "@/lib/admin/api";
import { tableLabel } from "@/lib/admin/defaults";
import { useAdmin } from "./AdminShell";
import { StatusBadge } from "./fields";

export default function Dashboard() {
  const admin = useAdmin();
  const [items, setItems] = useState<ListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listAll()
      .then(setItems)
      .catch((e) => setError((e as Error).message));
  }, []);

  const by = (table: ContentTable, status?: string) => (items ?? []).filter((i) => i.table === table && (!status || i.status === status)).length;
  const review = (items ?? []).filter((i) => i.status === "review");
  const recent = (items ?? []).slice(0, 8);
  const canPublish = admin?.role === "admin" || admin?.role === "reviewer";

  return (
    <div className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <p className="text-sm text-muted">Welcome{admin?.name ? `, ${admin.name}` : ""}</p>
          <h1 className="display mt-1 text-4xl">Dashboard</h1>
        </div>

        {error && <p className="border-s-2 border-rust bg-paper px-4 py-3 text-sm text-rust">{error}</p>}

        {/* Counts */}
        <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
          {TABLES.map((t) => (
            <Link key={t} href={`/admin/${t}`} className="group bg-paper p-4 hover:bg-paper-2 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">{tableLabel[t].many}</p>
              <p className="display mt-2 text-4xl">{items ? by(t) : "–"}</p>
              <p className="mt-2 text-xs text-muted">
                {items ? `${by(t, "published")} published · ${by(t, "review")} in review · ${by(t, "draft")} draft` : "Loading…"}
              </p>
            </Link>
          ))}
        </div>

        {/* Quick create */}
        <div className="flex flex-wrap gap-2">
          {TABLES.map((t) => (
            <Link key={t} href={`/admin/${t}/new`} className="h-10 border border-line-strong bg-paper px-4 text-sm leading-10 hover:border-ink">
              + New {tableLabel[t].one.toLowerCase()}
            </Link>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="border border-line bg-paper">
            <header className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-sm font-semibold">Needs review</h2>
              <span className="text-xs text-muted">{canPublish ? "You can publish these" : "Waiting for a reviewer"}</span>
            </header>
            {review.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">Nothing is waiting for review.</p>
            ) : (
              <ItemList items={review} />
            )}
          </section>

          <section className="border border-line bg-paper">
            <header className="border-b border-line px-5 py-3">
              <h2 className="text-sm font-semibold">Recently edited</h2>
            </header>
            {items && recent.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">Nothing yet. Start by adding a site — it appears on the map as soon as it is published.</p>
            ) : (
              <ItemList items={recent} />
            )}
          </section>
        </div>

        <section className="border border-line bg-paper p-5 text-sm leading-relaxed text-ink-2">
          <h2 className="font-semibold">How publishing works</h2>
          <ol className="mt-2 list-decimal space-y-1 ps-5">
            <li>Everything you type is saved automatically — a copy is also kept on this device in case the connection drops.</li>
            <li>New records start as <strong>Draft</strong> and are invisible on the website.</li>
            <li>Editors click <strong>Submit for review</strong>; reviewers and admins click <strong>Publish</strong>.</li>
            <li>Published records appear on the website immediately, in English and Arabic.</li>
          </ol>
        </section>
      </div>
    </div>
  );
}

function ItemList({ items }: { items: ListItem[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={`${i.table}:${i.id}`}>
          <Link href={`/admin/${i.table}/${i.id}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-paper-2">
            <span className="w-24 shrink-0 text-xs uppercase tracking-wider text-faint">{tableLabel[i.table].one}</span>
            <span className="min-w-0 flex-1 truncate" dir="auto">
              {i.title_en || i.title_ar || "(untitled)"}
            </span>
            <StatusBadge status={i.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
