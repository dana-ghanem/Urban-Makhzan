"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ContentTable, Locale, Media, Site } from "@/types/content";
import type { ArticleRow, MediaRow, ProjectRow, PublicationRow, SiteRow, SiteViewRow } from "@/types/database.types";
import type { Related } from "@/lib/content/repository";
import { db, getLinks, getRecord, listMedia } from "@/lib/admin/api";
import { getDraft } from "@/lib/admin/localStore";
import { toArticle, toMedia, toProject, toPublication, toSite } from "@/lib/content/mappers";
import { anchorOf, toMapSite } from "@/lib/map/data-client";
import { getDictionary } from "@/lib/i18n";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ArticleView from "@/components/views/ArticleView";
import SiteView from "@/components/views/SiteView";
import PublicationView from "@/components/views/PublicationView";
import ProjectView from "@/components/views/ProjectView";

export const PREVIEW_CHANNEL = "um-preview";

type Loaded = { table: ContentTable; row: Record<string, unknown>; geometry: Site["geometry"]; media: MediaRow[]; related: Related };

const emptyRelated: Related = { sites: [], articles: [], publications: [], projects: [] };

/** Load the related records (drafts included — this is the admin's preview). */
async function loadRelated(table: ContentTable, id: string): Promise<Related> {
  const links = await getLinks(table, id).catch(() => []);
  if (!links.length) return emptyRelated;
  const ids = (t: ContentTable) => links.filter((l) => l.table === t).map((l) => l.id);
  const fetchRows = async (t: ContentTable) => {
    const list = ids(t);
    if (!list.length) return [];
    const { data } = await db()
      .from(t === "sites" ? "sites_view" : t)
      .select("*")
      .in("id", list);
    return (data ?? []) as Record<string, unknown>[];
  };
  const [s, a, p, j] = await Promise.all([fetchRows("sites"), fetchRows("articles"), fetchRows("publications"), fetchRows("projects")]);
  const coverIds = [...s, ...a, ...p, ...j].map((r) => r.cover_media_id as string | null).filter(Boolean) as string[];
  const { data: covers } = coverIds.length ? await db().from("media").select("*").in("id", coverIds) : { data: [] };
  const idx = new Map(((covers ?? []) as MediaRow[]).map((m) => [m.id, toMedia(m)]));
  return {
    sites: s.map((r) => toSite(r as unknown as SiteViewRow, idx)),
    articles: a.map((r) => toArticle(r as unknown as ArticleRow, idx)),
    publications: p.map((r) => toPublication(r as unknown as PublicationRow, idx)),
    projects: j.map((r) => toProject(r as unknown as ProjectRow, idx)),
  };
}

/**
 * Admin preview: the record exactly as it will look on the website, including
 * unsaved changes. Opened in a frame by the editor so phone width can be tested.
 */
export default function Preview() {
  const params = useSearchParams();
  const table = params.get("table") as ContentTable | null;
  const id = params.get("id");
  const locale: Locale = params.get("lang") === "ar" ? "ar" : "en";
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!table || !id) return;
    try {
      const local = await getDraft(table, id).catch(() => undefined);
      let row = local?.row as unknown as Record<string, unknown> | undefined;
      let geometry = local?.geometry ?? null;
      if (!row) {
        const rec = await getRecord(table, id);
        if (!rec) throw new Error("Nothing to preview yet. Start typing in the editor.");
        geometry = (rec as { geojson?: Site["geometry"] }).geojson ?? null;
        row = rec as unknown as Record<string, unknown>;
      }
      const [media, related] = await Promise.all([listMedia(table, id).catch(() => []), loadRelated(table, id)]);
      setData({ table, row, geometry, media, related });
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [table, id]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    // Refresh whenever the editor saves a change.
    const channel = new BroadcastChannel(PREVIEW_CHANNEL);
    channel.onmessage = (e) => e.data?.id === id && void load();
    return () => {
      window.clearTimeout(t);
      channel.close();
    };
  }, [load, id]);

  if (error) return <p className="p-8 text-sm text-muted">{error}</p>;
  if (!data) return <p className="p-8 text-sm text-muted">Loading preview…</p>;

  const t = getDictionary(locale);
  const idx = new Map(data.media.map((m) => [m.id, toMedia(m)]));
  const media: Media[] = data.media.map(toMedia);

  let content: React.ReactNode = null;
  if (data.table === "sites") {
    const geometry = data.geometry as Site["geometry"];
    const viewRow = { ...(data.row as unknown as SiteRow), geojson: geometry, anchor: geometry ? { type: "Point", coordinates: anchorOf(geometry) } : null } as SiteViewRow;
    const site = toSite(viewRow, idx);
    content = <SiteView locale={locale} site={site} media={media} related={data.related} nearby={[]} mapSite={toMapSite(site, locale)} />;
  } else if (data.table === "articles") {
    const article = toArticle(data.row as unknown as ArticleRow, idx);
    const bodyIds = article.body.flatMap((b) => (b.type === "image" ? [b.media_id] : []));
    content = (
      <ArticleView
        locale={locale}
        article={article}
        bodyMedia={Object.fromEntries([...idx].filter(([k]) => bodyIds.includes(k)))}
        gallery={media.filter((m) => !bodyIds.includes(m.id) && m.id !== article.cover?.id)}
        related={data.related}
        mapSites={data.related.sites.map((s) => toMapSite(s, locale)).filter((s) => s !== null)}
      />
    );
  } else if (data.table === "publications") {
    content = <PublicationView locale={locale} pub={toPublication(data.row as unknown as PublicationRow, idx)} related={data.related} />;
  } else {
    content = (
      <ProjectView
        locale={locale}
        project={toProject(data.row as unknown as ProjectRow, idx)}
        media={media}
        related={data.related}
        mapSites={data.related.sites.map((s) => toMapSite(s, locale)).filter((s) => s !== null)}
      />
    );
  }

  return (
    <div lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="flex min-h-dvh flex-col bg-paper">
      <Header locale={locale} t={{ nav: t.nav, lang: t.lang, pillars: t.pillars, tagline: t.footer.tagline, write: t.write }} searchIndex={[]} />
      <main className="flex-1">{content}</main>
      <Footer locale={locale} />
    </div>
  );
}
