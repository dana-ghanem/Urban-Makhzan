"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ContentTable } from "@/types/content";
import { listAll, TABLES, type ListItem } from "@/lib/admin/api";
import { editHref, newHref, tableLabel, titleField } from "@/lib/admin/defaults";
import { allDrafts, allPending, type LocalDraft } from "@/lib/admin/localStore";
import { useAdmin } from "./AdminShell";
import { ArrowIcon, ArticleIcon, BookIcon, InfoIcon, MapIcon, ProjectIcon } from "@/components/ui/Icons";
import Analytics from "./Analytics";
import CardSketch from "./CardSketches";
import Messages from "./Messages";

const tableIcon: Record<ContentTable, typeof MapIcon> = { sites: MapIcon, articles: ArticleIcon, publications: BookIcon, projects: ProjectIcon };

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
    <div className="px-4 py-8 sm:px-6 sm:py-10 xl:px-10">
      <div className="mx-auto max-w-[1440px] space-y-8">
        {/* Welcome */}
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-muted">{admin?.name || "Urban Makhzan"}</p>
            <h1 className="display mt-3 text-[2.75rem] sm:text-[3.5rem]">Welcome back</h1>
            <span className="accent-rule mt-5" />
            <p className="eyebrow mt-5 text-muted">Documenting · Understanding · Preserving</p>
          </div>
          <div className="relative hidden h-40 sm:block lg:col-span-4" aria-hidden>
            <Image src="/dashboard/hero-sketch.png" alt="" fill sizes="(min-width: 1024px) 26vw, 60vw" quality={80} className="object-contain" preload />
          </div>
          <figure className="lg:col-span-3 lg:ps-6">
            <blockquote className="quote text-[1.125rem] text-ink-2">“Heritage is not just what we inherit, but what we choose to protect.”</blockquote>
            <span className="accent-rule mt-4" />
          </figure>
          <div className="flex flex-wrap gap-2 lg:col-span-12">
              {/* Opens the public website: only published content, exactly as visitors see it. */}
              <a href="/en" target="_blank" rel="noreferrer" className="btn btn-dark !min-h-10 !py-2 text-[0.8125rem]">
                View website as a visitor ↗
              </a>
              {TABLES.map((t) => (
                <Link key={t} href={newHref(t)} className="btn btn-outline !min-h-10 !py-2 text-[0.8125rem]">
                  + New {tableLabel[t].one.toLowerCase()}
                </Link>
              ))}
          </div>
        </div>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
        {error && <p className="rounded-md border-s-2 border-[#c48a2c] bg-card px-4 py-3 text-sm text-ink-2">{error}</p>}

        {(device.length > 0 || pendingFiles > 0) && (
          <section className="overflow-hidden rounded-md border border-[#c48a2c] bg-card">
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
                      <span className="eyebrow w-24 shrink-0 !text-[0.625rem] text-faint">{tableLabel[d.table].one}</span>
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

        {/* Content counts */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {TABLES.map((t) => {
            const Icon = tableIcon[t];
            return (
              <Link key={t} href={`/adchanges/${t}`} className="card group relative overflow-hidden p-5 transition-colors hover:border-line-strong sm:p-6">
                <CardSketch table={t} className="pointer-events-none absolute -bottom-3 -end-3 h-[78%] w-auto text-ink/[0.13] transition-colors duration-500 group-hover:text-ink/25" />
                <span className="relative flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-full border hairline text-ink-2">
                    <Icon size={18} />
                  </span>
                  <span className="arrow-circle">
                    <ArrowIcon size={14} className="arrow" />
                  </span>
                </span>
                <p className="eyebrow relative mt-6 text-muted">{tableLabel[t].many}</p>
                <p className="num relative mt-2 text-[2.75rem]">{items ? by(t) : "…"}</p>
                <p className="relative mt-2 text-xs text-muted">{items ? `${by(t, "published")} published · ${by(t, "draft")} draft` : "Loading…"}</p>
              </Link>
            );
          })}
        </div>

        <Messages />

        <Analytics />


        {/* How it works: a button at the bottom; the explanation opens when pressed */}
        <details className="group text-xs leading-relaxed text-muted">
          <summary className="btn btn-outline inline-flex !min-h-9 cursor-pointer list-none !py-1.5 text-[0.8125rem] [&::-webkit-details-marker]:hidden">
            <InfoIcon size={16} />
            How it works
            <span className="text-faint transition-transform group-open:rotate-180">▾</span>
          </summary>
          <ul className="card mt-3 max-w-3xl list-disc space-y-1 py-4 pe-5 ps-9">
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
            <li>
              Select words while writing an article and press <strong className="font-semibold text-ink-2"># Mark as keyword</strong>. Articles, publications and projects that share keywords are shown as
              related on the website.
            </li>
          </ul>
        </details>
        </div>

        {/* Recent activity, on the side */}
        <aside className="xl:sticky xl:top-24 xl:self-start">
          <h2 className="eyebrow flex items-center gap-2.5 text-ink">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            Recent activity
          </h2>
          <span className="accent-rule mt-4 !w-6" />
          {items && recent.length === 0 ? (
            <p className="mt-5 text-sm text-muted">Nothing yet. Start by adding a site. It appears on the map once published.</p>
          ) : !items ? (
            <p className="mt-5 text-sm text-muted">Loading…</p>
          ) : (
            <ol className="relative mt-5 space-y-1 border-s hairline">
              {recent.map((i) => (
                <li key={`${i.table}:${i.id}`} className="relative">
                  <span className={`absolute -start-[4.5px] top-[1.15rem] size-2 rounded-full ring-4 ring-paper ${i.status === "published" ? "bg-red" : "bg-line-strong"}`} aria-hidden />
                  <Link href={editHref(i.table, i.id)} className="group block rounded-md py-2.5 pe-2 ps-5 transition-colors hover:bg-card">
                    <span className="eyebrow block !text-[0.625rem] text-faint">
                      {tableLabel[i.table].one} · {i.status === "published" ? "Published" : "Draft"}
                    </span>
                    <span className="mt-1 block truncate font-serif text-[1.0625rem] group-hover:underline" dir="auto">
                      {i.title_en || i.title_ar || "(untitled)"}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">{new Date(i.updated_at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </aside>
        </div>
      </div>
    </div>
  );
}

