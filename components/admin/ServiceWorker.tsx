"use client";

import { useEffect } from "react";

/** Installs the admin's offline support (production builds only). */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/ac-sw.js", { scope: "/adchanges/" }).catch(() => {});
  }, []);
  return null;
}
