"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ArticleRow, MediaRow } from "@/types/database.types";
import { cn } from "@/lib/utils";

type Block = ArticleRow["body"][number];
type Lang = "en" | "ar";
type TextStyle = "p" | "h2" | "quote";
/** Which field has the cursor: a header field, or a body block */
type Focus = { field: "title" | "author" | "excerpt" } | { block: number };

const PAGE_PAD = "px-6 sm:px-12 lg:px-14";

const styleLabel: Record<TextStyle, string> = { p: "Normal text", h2: "Heading", quote: "Quote" };

const placeholders = {
  title: { en: "Title", ar: "العنوان" },
  author: { en: "Author", ar: "الكاتب" },
  excerpt: { en: "Short introduction (shown on article cards)", ar: "مقدمة قصيرة (تظهر على بطاقات المقالات)" },
  p: { en: "Start writing…", ar: "ابدأ الكتابة…" },
  h2: { en: "Heading", ar: "عنوان فرعي" },
  quote: { en: "Quotation", ar: "اقتباس" },
};

/** A borderless text area that grows with its content, so typing feels like writing on a page. */
function PageText({
  value,
  onChange,
  lang,
  placeholder,
  className,
  onKeyDown,
  onFocus,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  lang: Lang;
  placeholder: string;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onFocus?: () => void;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const grow = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  useLayoutEffect(grow, [value]);
  useEffect(() => {
    window.addEventListener("resize", grow);
    return () => window.removeEventListener("resize", grow);
  }, []);
  return (
    <textarea
      ref={(el) => {
        ref.current = el;
        inputRef?.(el);
      }}
      rows={1}
      value={value}
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      className={cn(
        "block w-full resize-none overflow-hidden border-0 bg-transparent p-0 outline-none placeholder:text-[#b5b0a6] focus:bg-[#f7f5f0]",
        lang === "ar" && "font-[family-name:var(--font-plex-ar)]",
        className,
      )}
    />
  );
}

type Props = {
  row: ArticleRow;
  update: (patch: Partial<ArticleRow>) => void;
  media: MediaRow[];
};

/**
 * Article editor laid out like a word processor's two-page view: the English
 * article is typed on the left page and the Arabic article on the right page.
 * Each paragraph sits next to its translation, exactly as on the website.
 */
export default function ArticleDocument({ row, update, media }: Props) {
  const body = row.body.length ? row.body : [{ type: "p" as const, en: "", ar: "" }];
  const [focus, setFocus] = useState<Focus | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const refs = useRef(new Map<string, HTMLTextAreaElement>());
  const [pendingFocus, setPendingFocus] = useState<{ key: string; atEnd: boolean } | null>(null);
  const visuals = media.filter((m) => m.file_type === "photo" || m.file_type === "video" || m.file_type === "drawing");

  useEffect(() => {
    if (!pendingFocus) return;
    const el = refs.current.get(pendingFocus.key);
    if (el) {
      el.focus();
      const pos = pendingFocus.atEnd ? el.value.length : 0;
      el.setSelectionRange(pos, pos);
    }
    const t = window.setTimeout(() => setPendingFocus(null), 0);
    return () => window.clearTimeout(t);
  }, [pendingFocus]);

  const setBody = (next: Block[]) => update({ body: next });
  const setBlock = (i: number, b: Block) => setBody(body.map((x, j) => (j === i ? b : x)));
  const insertAt = (i: number, b: Block, focusLang: Lang = lang) => {
    setBody([...body.slice(0, i), b, ...body.slice(i)]);
    setFocus({ block: i });
    if (b.type !== "image") setPendingFocus({ key: `${i}-${focusLang}`, atEnd: false });
  };
  const removeAt = (i: number) => {
    const next = body.filter((_, j) => j !== i);
    setBody(next.length ? next : [{ type: "p", en: "", ar: "" }]);
    setFocus(null);
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= body.length) return;
    const next = [...body];
    [next[i], next[j]] = [next[j], next[i]];
    setBody(next);
    setFocus({ block: j });
  };

  const current = focus && "block" in focus ? focus.block : null;
  const currentBlock = current !== null ? body[current] : null;
  const insertIndex = current !== null ? current + 1 : body.length;

  /* Word-like keys: Enter starts a new paragraph, Backspace in an empty paragraph removes it. */
  const onKeyDown = (i: number, l: Lang) => (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const b = body[i];
    if (b.type === "image") return;
    const el = e.currentTarget;
    const atEnd = el.selectionStart === el.value.length && el.selectionEnd === el.value.length;
    if (e.key === "Enter" && !e.shiftKey && atEnd) {
      e.preventDefault();
      insertAt(i + 1, { type: "p", en: "", ar: "" }, l);
    }
    if (e.key === "Backspace" && !b.en && !b.ar && body.length > 1) {
      e.preventDefault();
      removeAt(i);
      if (i > 0) setPendingFocus({ key: `${i - 1}-${l}`, atEnd: true });
    }
  };

  const header = (field: "title" | "author" | "excerpt", className: string) => (
    <div className="grid lg:grid-cols-2 lg:gap-x-6">
      {(["en", "ar"] as const).map((l) => (
        <div key={l} className={cn(`page-${l} min-w-0`, PAGE_PAD)}>
          <PageText
            value={String(row[`${field}_${l}`] ?? "")}
            onChange={(v) => update({ [`${field}_${l}`]: v } as Partial<ArticleRow>)}
            lang={l}
            placeholder={placeholders[field][l]}
            className={className}
            onFocus={() => {
              setFocus({ field });
              setLang(l);
            }}
          />
        </div>
      ))}
    </div>
  );

  const toolBtn = "h-8 px-2.5 text-sm text-ink-2 hover:bg-paper-2 disabled:opacity-35 disabled:hover:bg-transparent";

  return (
    <div>
      {/* Toolbar, like a word processor's ribbon */}
      <div className="z-20 flex flex-wrap items-center gap-1 border border-line-strong bg-paper px-2 py-1.5 shadow-sm lg:sticky lg:top-[4.75rem]">
        <select
          aria-label="Text style"
          value={currentBlock && currentBlock.type !== "image" ? currentBlock.type : ""}
          disabled={!currentBlock || currentBlock.type === "image"}
          onChange={(e) => currentBlock && currentBlock.type !== "image" && setBlock(current!, { ...currentBlock, type: e.target.value as TextStyle })}
          className="h-8 w-36 border border-line-strong bg-paper px-2 text-sm disabled:opacity-40"
        >
          <option value="" disabled>
            Text style
          </option>
          {(Object.keys(styleLabel) as TextStyle[]).map((s) => (
            <option key={s} value={s}>
              {styleLabel[s]}
            </option>
          ))}
        </select>
        <span className="mx-1 h-5 w-px bg-line" />
        <button type="button" className={toolBtn} onClick={() => insertAt(insertIndex, { type: "p", en: "", ar: "" })}>
          + Paragraph
        </button>
        <button type="button" className={toolBtn} onClick={() => insertAt(insertIndex, { type: "h2", en: "", ar: "" })}>
          + Heading
        </button>
        <button type="button" className={toolBtn} onClick={() => insertAt(insertIndex, { type: "image", media_id: visuals[0]?.id ?? "" })}>
          + Photo / video
        </button>
        <span className="mx-1 h-5 w-px bg-line" />
        <button type="button" className={toolBtn} disabled={current === null || current === 0} onClick={() => current !== null && move(current, -1)} aria-label="Move block up">
          ↑
        </button>
        <button type="button" className={toolBtn} disabled={current === null || current === body.length - 1} onClick={() => current !== null && move(current, 1)} aria-label="Move block down">
          ↓
        </button>
        <button type="button" className={cn(toolBtn, "text-rust")} disabled={current === null} onClick={() => current !== null && removeAt(current)}>
          Delete block
        </button>
        <span className="ms-auto hidden text-xs text-faint xl:block">Enter = new paragraph · Shift+Enter = new line</span>
      </div>

      {/* Canvas with the two pages */}
      <div className="doc-canvas -mx-4 mt-3 px-3 py-5 sm:-mx-5 sm:px-6 sm:py-8">
        {/* Phones and tablets: one page at a time */}
        <div className="mb-3 flex justify-end lg:hidden">
          <div className="flex border border-line-strong bg-paper">
            {(["en", "ar"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} className={cn("h-9 px-4 text-sm", lang === l ? "bg-ink text-paper" : "text-ink-2", l === "ar" && "font-[family-name:var(--font-plex-ar)]")}>
                {l === "en" ? "English page" : "الصفحة العربية"}
              </button>
            ))}
          </div>
        </div>

        <div className="spread" data-lang={lang} dir="ltr">
          <div className="doc-pages mx-auto max-w-[1180px] pb-14 pt-10 sm:pb-16 sm:pt-14 lg:min-h-[52rem]">
            {/* Page labels, outside the text */}
            <div className="grid pb-6 lg:grid-cols-2 lg:gap-x-6" aria-hidden>
              <p className={cn("page-en text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-faint", PAGE_PAD)}>English</p>
              <p className={cn("page-ar font-[family-name:var(--font-plex-ar)] text-xs text-faint", PAGE_PAD)} dir="rtl">
                العربية
              </p>
            </div>

            {header("title", "font-serif text-[2rem] leading-tight sm:text-[2.5rem]")}
            <div className="mt-4">{header("author", "text-sm font-semibold text-ink-2")}</div>
            <div className="mt-3">{header("excerpt", "text-lg leading-relaxed text-muted")}</div>

            <div className="mt-8 space-y-4">
              {body.map((b, i) => (
                <div key={i} className={cn("relative", current === i && "outline outline-1 -outline-offset-1 outline-[#c6b791]/60")} onFocusCapture={() => setFocus({ block: i })}>
                  {b.type === "image" ? (
                    <ImageRow
                      block={b}
                      visuals={visuals}
                      selected={current === i}
                      onSelect={() => setFocus({ block: i })}
                      onPick={(media_id) => setBlock(i, { type: "image", media_id })}
                    />
                  ) : (
                    <div className="grid lg:grid-cols-2 lg:gap-x-6">
                      {(["en", "ar"] as const).map((l) => (
                        <div key={l} className={cn(`page-${l} min-w-0`, PAGE_PAD)}>
                          <PageText
                            value={b[l]}
                            onChange={(v) => setBlock(i, { ...b, [l]: v })}
                            lang={l}
                            placeholder={i === 0 || b.type !== "p" ? placeholders[b.type][l] : ""}
                            onKeyDown={onKeyDown(i, l)}
                            onFocus={() => setLang(l)}
                            inputRef={(el) => (el ? refs.current.set(`${i}-${l}`, el) : refs.current.delete(`${i}-${l}`))}
                            className={cn(
                              b.type === "p" && "prose-um !text-[1.0625rem] leading-[1.75]",
                              b.type === "h2" && "font-serif text-[1.75rem] leading-snug",
                              b.type === "quote" && (l === "ar" ? "border-r-2 border-sand pr-5" : "border-l-2 border-sand pl-5") + " font-serif text-[1.375rem] italic leading-snug text-ink-2",
                            )}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A photo or video placed in the text: chosen once, shown on both pages. */
function ImageRow({ block, visuals, selected, onSelect, onPick }: { block: { type: "image"; media_id: string }; visuals: MediaRow[]; selected: boolean; onSelect: () => void; onPick: (id: string) => void }) {
  const m = visuals.find((v) => v.id === block.media_id);
  const preview = (l: Lang) => (
    <div key={l} className={cn(`page-${l} min-w-0`, PAGE_PAD)}>
      {m ? (
        <button type="button" onClick={onSelect} className="relative block aspect-[4/3] w-full overflow-hidden bg-paper-3" aria-label="Select this photo">
          {m.file_type === "video" ? <video src={m.file_url} muted preload="metadata" className="size-full object-cover" /> : <Image src={m.file_url} alt="" fill sizes="540px" className="object-cover" />}
        </button>
      ) : (
        <button type="button" onClick={onSelect} className="hatch grid aspect-[4/3] w-full place-items-center border border-dashed border-line-strong text-sm text-muted">
          {l === "en" ? "Choose a photo or video below" : "اختر صورة أو فيديو أدناه"}
        </button>
      )}
      {m && (m[l === "en" ? "caption_en" : "caption_ar"] || m.credit) && (
        <p className="mt-2 text-[0.8125rem] text-muted" dir={l === "ar" ? "rtl" : "ltr"}>
          {m[l === "en" ? "caption_en" : "caption_ar"]}
        </p>
      )}
    </div>
  );

  return (
    <div>
      <div className="grid lg:grid-cols-2 lg:gap-x-6">{(["en", "ar"] as const).map(preview)}</div>
      {(selected || !m) && (
        <div className={cn("mt-3", PAGE_PAD)}>
          {visuals.length === 0 ? (
            <p className="text-sm text-muted">Upload photos or videos in the “Photos & videos” section below, then choose one here.</p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {visuals.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onPick(v.id)}
                  className={cn("relative h-16 w-24 shrink-0 border-2 bg-paper-3", v.id === block.media_id ? "border-ink" : "border-transparent opacity-70 hover:opacity-100")}
                  aria-pressed={v.id === block.media_id}
                >
                  {v.file_type === "video" ? <video src={v.file_url} muted preload="metadata" className="size-full object-cover" /> : <Image src={v.file_url} alt="" fill sizes="96px" className="object-cover" />}
                </button>
              ))}
            </div>
          )}
          <p className="mt-1 text-xs text-faint">Uploaded once, shown on both the English and Arabic pages. Captions are edited with the photo below.</p>
        </div>
      )}
    </div>
  );
}
