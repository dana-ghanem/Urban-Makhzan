"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

const KINDS = ["map", "sites", "articles", "publications", "projects", "about"];

/** Anonymous visitor id kept in this browser (no cookie, no personal data). */
function visitorId() {
  try {
    let id = localStorage.getItem("um:vid");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("um:vid", id);
    }
    return id;
  } catch {
    return null;
  }
}

/**
 * Records one anonymous page view per page shown, for the admin dashboard's
 * visitor analytics. Skipped for signed-in admins, when the browser asks not
 * to be tracked, and everywhere except the published website.
 */
export default function VisitTracker() {
  const pathname = usePathname();
  const last = useRef<{ path: string; at: number } | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || navigator.doNotTrack === "1") return;
    // Only the published website counts: never development or tests on this computer.
    if (process.env.NODE_ENV !== "production" || ["localhost", "127.0.0.1", "[::1]", "0.0.0.0"].includes(location.hostname) || location.hostname.endsWith(".local")) return;
    try {
      if (localStorage.getItem("um:admin")) return; // admins' own visits are not counted
    } catch {
      /* storage blocked: still count */
    }
    if (last.current && last.current.path === pathname && Date.now() - last.current.at < 10_000) return;
    last.current = { path: pathname, at: Date.now() };

    const [, locale, section, slug] = pathname.split("/");
    const kind = !section ? "home" : KINDS.includes(section) ? section : "other";
    const body = {
      path: pathname.slice(0, 300),
      kind,
      slug: slug ? decodeURIComponent(slug).slice(0, 200) : null,
      locale: locale === "ar" ? "ar" : "en",
      visitor_id: visitorId(),
      device: window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop",
    };
    fetch(`${SUPABASE_URL}/rest/v1/page_views`, {
      method: "POST",
      keepalive: true,
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(body),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
