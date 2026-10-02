"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale, Media } from "@/types/content";
import { cn } from "@/lib/utils";
import { ChevronIcon, CloseIcon } from "./Icons";

/** Photo and video grid with a full-screen viewer (keyboard and swipe navigation). */
export default function Gallery({ items, locale, labels }: { items: Media[]; locale: Locale; labels: { close: string; previous: string; next: string } }) {
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const photos = items.filter((m) => m.type === "photo" || m.type === "drawing" || m.type === "video");

  const go = useCallback((delta: number) => setOpen((i) => (i === null ? i : (i + delta + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open === null) return;
    const rtl = document.documentElement.dir === "rtl";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, go]);

  if (!photos.length) return null;
  const current = open !== null ? photos[open] : null;

  return (
    <>
      <ul className={cn("grid gap-3 sm:gap-4", photos.length === 1 ? "grid-cols-1" : "grid-cols-2 lg:grid-cols-3")}>
        {photos.map((m, i) => (
          <li key={m.id} className={cn(i === 0 && photos.length > 2 && "col-span-2 row-span-2")}>
            <button onClick={() => setOpen(i)} className="group relative block aspect-[4/3] h-full w-full overflow-hidden bg-paper-3" aria-label={m.caption[locale] || `${i + 1}`}>
              {m.type === "video" ? (
                <>
                  <video src={`${m.url}#t=0.5`} muted playsInline preload="metadata" className="size-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-14 place-items-center rounded-full bg-ink/70 text-paper transition-transform group-hover:scale-110">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </span>
                </>
              ) : (
                <Image
                  src={m.url}
                  alt={m.caption[locale] || ""}
                  fill
                  sizes={i === 0 && photos.length > 2 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
                  quality={70}
                  className={cn("transition-transform duration-700 group-hover:scale-[1.03]", m.type === "drawing" ? "object-contain p-3" : "object-cover")}
                />
              )}
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-ink/95 text-paper"
          role="dialog"
          aria-modal="true"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            const rtl = document.documentElement.dir === "rtl";
            if (Math.abs(dx) > 50) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-mono text-xs tracking-widest text-paper/60" dir="ltr">
              {open! + 1} / {photos.length}
            </span>
            <button onClick={() => setOpen(null)} className="grid size-11 place-items-center" aria-label={labels.close}>
              <CloseIcon />
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            {current.type === "video" ? (
              <video key={current.id} src={current.url} controls autoPlay playsInline className="absolute inset-0 size-full object-contain" />
            ) : (
              <Image src={current.url} alt={current.caption[locale] || ""} fill sizes="100vw" quality={80} className="object-contain" />
            )}
            {photos.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute start-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-ink/50 hover:bg-ink sm:grid" aria-label={labels.previous}>
                  <ChevronIcon className="rotate-180 rtl:rotate-0" />
                </button>
                <button onClick={() => go(1)} className="absolute end-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-ink/50 hover:bg-ink sm:grid" aria-label={labels.next}>
                  <ChevronIcon className="rtl:rotate-180" />
                </button>
              </>
            )}
          </div>
          <div className="min-h-16 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 text-sm text-paper/80">
            {current.caption[locale]}
            {current.credit && <span className="ms-3 text-xs text-paper/50">© {current.credit}</span>}
          </div>
        </div>
      )}
    </>
  );
}
