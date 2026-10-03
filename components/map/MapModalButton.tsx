"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/types/content";
import type { MapSite, MapTag } from "@/lib/map/types";
import { cn } from "@/lib/utils";
import { CloseIcon, MapIcon } from "@/components/ui/Icons";
import LebanonMap from "./LebanonMap";

type Props = {
  locale: Locale;
  label: string;
  title: string;
  closeLabel: string;
  fullMapLabel: string;
  site?: MapSite;
  tag?: MapTag;
  className?: string;
};

/** "View on map": opens the map in a window on the same page, zoomed to this place. */
export default function MapModalButton({ locale, label, title, closeLabel, fullMapLabel, site, tag, className }: Props) {
  const [open, setOpen] = useState(false);
  const id = site?.id ?? tag?.id;
  const fullHref = site ? `/${locale}/map?site=${site.slug}` : tag ? `/${locale}/map?tag=${tag.kind}/${tag.slug}` : `/${locale}/map`;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  if (!id) return null;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn("btn btn-outline", className)}>
        <MapIcon size={16} /> {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={title}>
          <div className="slide-up flex h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl sm:h-[80dvh] sm:max-w-5xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
              <p className="min-w-0 truncate text-lg font-medium tracking-tight">{title}</p>
              <div className="flex shrink-0 items-center gap-2">
                <Link href={fullHref} className="hidden text-sm underline underline-offset-4 hover:no-underline sm:inline">
                  {fullMapLabel}
                </Link>
                <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-paper-2" aria-label={closeLabel}>
                  <CloseIcon />
                </button>
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              <LebanonMap locale={locale} sites={site ? [site] : []} tags={tag ? [tag] : []} variant="explorer" focusId={id} selectedId={id} />
            </div>
            <Link href={fullHref} className="border-t border-line px-5 py-3.5 text-center text-sm font-medium sm:hidden">
              {fullMapLabel}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
