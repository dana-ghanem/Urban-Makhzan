"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ContentTable } from "@/types/content";
import { listAll, TABLES, type ListItem } from "@/lib/admin/api";
import { editHref, newHref, tableLabel, titleField } from "@/lib/admin/defaults";
import { allDrafts, allPending, type LocalDraft } from "@/lib/admin/localStore";
import { useAdmin } from "./AdminShell";
import { StatusBadge } from "./fields";
import { InfoIcon } from "@/components/ui/Icons";
import Analytics from "./Analytics";
import Messages from "./Messages";

export default function Dashboard() {
  const admin = useAdmin();
  const [items, setItems] = useState<ListItem[] | null>(null);
  const [device, setDevice] = useState<LocalDraft[]>([]);
  const [pendingFiles, setPendingFiles] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    allDrafts()
      .then((d) => setDevice(d.filter((x) => !x.synced).sort((a, b) => b.savedAt - a.savedAt)))
      .catch(() => {});
    allPending()
      .then((p) => setPendingFiles(p.length))
      .catch(() => {});
    listAll()
      .then(setItems)
      .catch((e) => {
        setItems([]);
        setError(`Could not reach the database (${(e as Error).message}). Work saved on this computer is listed below.`);
      });
  }, []);

  const by = (table: ContentTable, status?: string) => (items ?? []).filter((i) => i.table === table && (!status || i.status === status)).length;
  const recent = (items ?? []).slice(0, 8);

  return (
    <div className="px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Welcome{admin?.name ? `, ${admin.name}` : ""}</p>
            <h1 className="display mt-1 text-4xl">Dashboard</h1>
          </div>
          {/* Opens the public website: only published content, exactly as visitors see it. */}
          <div className="flex flex-wrap gap-2">
            <a href="/en" target="_blank" rel="noreferrer" className="btn btn-dark">
              View website as a visitor ↗
            </a>
            <a href="/ar" target="_blank" rel="noreferrer" className="btn btn-outline font-[family-name:var(--font-plex-ar)] normal-case tracking-normal">
              الموقع بالعربية ↗
            </a>
          </div>
        </div>

        {error && <p className="border-s-2 border-[#c48a2c] bg-paper px-4 py-3 text-sm text-ink-2">{error}</p>}

        {(device.length > 0 || pendingFiles > 0) && (
          <section className="border border-[#c48a2c] bg-paper">
            <header className="border-b border-line bg-[#c48a2c]/10 px-5 py-3">
              <h2 className="text-sm font-semibold">Saved on this computer, not uploaded yet</h2>
              <p className="mt-0.5 text-xs text-muted">
                Created or edited while offline (or not published yet). They upload automatically when you open them online.
                {pendingFiles > 0 && ` ${pendingFiles} photo/video file${pendingFiles > 1 ? "s" : ""} waiting to upload.`}
              </p>
            </header>
            <ul className="divide-y divide-line">
              {device.map((d) => {
                const r = d.row as unknown as Record<string, string>;
                const tf = titleField[d.table];
                return (
                  <li key={d.key}>
                    <Link href={editHref(d.table, d.id)} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-paper-2">
                      <span className="w-24 shrink-0 text-xs uppercase tracking-wider text-faint">{tableLabel[d.table].one}</span>
                      <span className="min-w-0 flex-1 truncate" dir="auto">
                        {r[`${tf}_en`] || r[`${tf}_ar`] || "(untitled)"}
                      </span>
                      <span className="shrink-0 text-xs text-muted">{new Date(d.savedAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
          {TABLES.map((t) => (
            <Link key={t} href={`/adchanges/${t}`} className="bg-paper p-4 hover:bg-paper-2 sm:p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-faint">{tableLabel[t].many}</p>
              <p className="display mt-2 text-4xl">{items ? by(t) : "…"}</p>
              <p className="mt-2 text-xs text-muted">{items ? `${by(t, "published")} published · ${by(t, "draft")} draft` : "Loading…"}</p>
            </Link>
          ))}
        </div>

        <Messages />

        <Analytics />

        <div className="flex flex-wrap gap-2">
          {TABLES.map((t) => (
            <Link key={t} href={newHref(t)} className="h-10 border border-line-strong bg-paper px-4 text-sm leading-10 hover:border-ink">
              + New {tableLabel[t].one.toLowerCase()}
            </Link>
          ))}
        </div>

        <section className="border border-line bg-paper">
          <header className="border-b border-line px-5 py-3">
            <h2 className="text-sm font-semibold">Recently edited</h2>
          </header>
          {items && recent.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted">Nothing yet. Start by adding a site. It appears on the map once published.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((i) => (
                <li key={`${i.table}:${i.id}`}>
                  <Link href={editHref(i.table, i.id)} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-paper-2">
                    <span className="w-24 shrink-0 text-xs uppercase tracking-wider text-faint">{tableLabel[i.table].one}</span>
                    <span className="min-w-0 flex-1 truncate" dir="auto">
                      {i.title_en || i.title_ar || "(untitled)"}
                    </span>
                    <StatusBadge status={i.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>


        {/* How it works: a button at the bottom; the explanation opens when pressed */}
        <details className="group border-t border-line pt-4 text-xs leading-relaxed text-muted">
          <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-2 border border-line-strong bg-paper px-3 text-sm text-ink-2 hover:border-ink [&::-webkit-details-marker]:hidden">
            <InfoIcon size={16} />
            How it works
            <span className="text-faint transition-transform group-open:rotate-180">▾</span>
          </summary>
          <ul className="mt-3 max-w-3xl list-disc space-y-1 ps-5">
            <li>Everything you type is saved on this computer instantly, even without wifi or after a crash.</li>
            <li>When online, drafts are also saved to the database every few seconds.</li>
            <li>
              <strong className="font-semibold text-ink-2">Save draft</strong> keeps it private. <strong className="font-semibold text-ink-2">Publish</strong> asks you to confirm, then shows it on the
              website in English and Arabic.
            </li>
            <li>
              Published items can be edited at any time. Changes go live when you click <strong className="font-semibold text-ink-2">Publish changes</strong>.
            </li>
            <li>Photos and videos are optional, uploaded once and shown in both languages.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
