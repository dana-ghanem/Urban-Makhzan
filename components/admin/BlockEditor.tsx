"use client";

import Image from "next/image";
import type { ArticleRow, MediaRow } from "@/types/database.types";
import { cn } from "@/lib/utils";

type Block = ArticleRow["body"][number];
type TextType = "p" | "h2" | "quote";

const typeLabel: Record<Block["type"], string> = { p: "Paragraph", h2: "Heading", quote: "Quote", image: "Photo / video" };

/**
 * Article body. Each text block holds the English and Arabic version side by
 * side, exactly as the two pages of the reading spread line up. Photo blocks
 * are shared by both languages.
 */
export default function BlockEditor({ value, onChange, media }: { value: Block[]; onChange: (v: Block[]) => void; media: MediaRow[] }) {
  const photos = media.filter((m) => m.file_type === "photo" || m.file_type === "drawing" || m.file_type === "video");
  const set = (i: number, b: Block) => onChange(value.map((x, j) => (j === i ? b : x)));
  const insert = (i: number, b: Block) => onChange([...value.slice(0, i), b, ...value.slice(i)]);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const changeType = (i: number, type: Block["type"]) => {
    const b = value[i];
    if (type === "image") set(i, { type: "image", media_id: photos[0]?.id ?? "" });
    else set(i, b.type === "image" ? { type, en: "", ar: "" } : { ...b, type });
  };

  return (
    <div className="space-y-3">
      {/* Written as an open book: English page on the left, Arabic page on the right — like the website. */}
      <div className="book-desk -mx-4 px-2 py-4 sm:-mx-5 sm:px-4 sm:py-6">
      <div className="book">
      <div className="grid pt-5 lg:grid-cols-2" aria-hidden>
        <p className="mx-4 flex justify-between border-b border-line pb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-faint lg:mx-8">
          <span>Urban Makhzan</span>
          <span>English page</span>
        </p>
        <p className="mx-4 hidden justify-between border-b border-line pb-2 font-[family-name:var(--font-plex-ar)] text-xs text-faint lg:mx-8 lg:flex" dir="rtl">
          <span>أوربان مخزن</span>
          <span>الصفحة العربية</span>
        </p>
      </div>
      {value.map((b, i) => (
        <div key={i} className="group/block relative py-2">
          <div className="mx-4 flex flex-wrap items-center gap-2 py-1 text-xs text-faint opacity-70 transition-opacity focus-within:opacity-100 group-hover/block:opacity-100 lg:mx-8">
            <select value={b.type} onChange={(e) => changeType(i, e.target.value as Block["type"])} className="h-7 border border-line-strong bg-paper px-1.5">
              {(Object.keys(typeLabel) as Block["type"][]).map((t) => (
                <option key={t} value={t}>
                  {typeLabel[t]}
                </option>
              ))}
            </select>
            <span className="flex-1" />
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="px-1.5 disabled:opacity-30" aria-label="Move up">
              ↑
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="px-1.5 disabled:opacity-30" aria-label="Move down">
              ↓
            </button>
            <button type="button" onClick={() => insert(i + 1, { type: "p", en: "", ar: "" })} className="px-1.5 underline">
              + below
            </button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="px-1.5 text-rust underline">
              Delete
            </button>
          </div>

          {b.type === "image" ? (
            <div className="mx-4 border border-dashed border-line-strong bg-paper/60 p-3 lg:mx-8">
              {photos.length === 0 ? (
                <p className="text-sm text-muted">Upload photos or videos in the “Photos & videos” section below, then choose one here.</p>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {photos.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => set(i, { type: "image", media_id: m.id })}
                      className={cn("relative h-20 w-28 shrink-0 border-2 bg-paper-3", b.media_id === m.id ? "border-ink" : "border-transparent opacity-70 hover:opacity-100")}
                      aria-pressed={b.media_id === m.id}
                    >
                      {m.file_type === "video" ? <video src={m.file_url} muted preload="metadata" className="size-full object-cover" /> : <Image src={m.file_url} alt="" fill sizes="112px" className="object-cover" />}
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-2 text-xs text-faint">Added once, shown on both the English and Arabic pages. Captions are edited with the file below.</p>
            </div>
          ) : (
            <div className="grid gap-2 lg:grid-cols-2 lg:gap-0">
              {(["en", "ar"] as const).map((lang) => (
                <textarea
                  key={lang}
                  value={b[lang]}
                  onChange={(e) => set(i, { ...b, [lang]: e.target.value } as Block)}
                  rows={b.type === "p" ? 5 : 2}
                  dir={lang === "ar" ? "rtl" : "ltr"}
                  lang={lang}
                  placeholder={lang === "en" ? `${typeLabel[b.type as TextType]} (English)` : `${typeLabel[b.type as TextType]} (عربي)`}
                  className={cn(
                    "mx-4 block w-[calc(100%-2rem)] resize-y border-0 border-b border-dashed border-line-strong bg-transparent px-1 py-2 leading-relaxed outline-none placeholder:text-faint focus:border-solid focus:border-ink lg:mx-8 lg:w-[calc(100%-4rem)]",
                    lang === "ar" && "font-[family-name:var(--font-plex-ar)] text-base",
                    b.type === "h2" && "font-serif text-lg",
                    b.type === "quote" && "font-serif italic",
                  )}
                />
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="grid pb-5 pt-6 font-serif text-sm text-faint lg:grid-cols-2" aria-hidden>
        <p className="text-center">1</p>
        <p className="hidden text-center lg:block">2</p>
      </div>
      </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["p", "h2", "quote", "image"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => insert(value.length, t === "image" ? { type: "image", media_id: photos[0]?.id ?? "" } : { type: t, en: "", ar: "" })}
            className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink"
          >
            + {typeLabel[t]}
          </button>
        ))}
      </div>
    </div>
  );
}
