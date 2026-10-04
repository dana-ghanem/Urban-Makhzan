"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ArticleRow, MediaRow } from "@/types/database.types";
import { deleteMedia, isNetworkError, listMedia, MAX_UPLOAD_BYTES, updateMedia, uploadMedia } from "@/lib/admin/api";
import { addPending, deletePending, listPending, type PendingFile } from "@/lib/admin/localStore";
import { useOnline } from "@/lib/admin/useRecordEditor";
import { cn } from "@/lib/utils";
import { addKeyword, normalizeKeyword } from "@/lib/admin/keywords";

type Block = ArticleRow["body"][number];
type Lang = "en" | "ar";
type TextStyle = "p" | "h2" | "quote";

const PAGE_PAD = "px-6 sm:px-12 lg:px-14";
/** Body blocks can point at a file still waiting on this computer: "pending:<key>" */
const PENDING = "pending:";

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
  onBlur,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  lang: Lang;
  placeholder: string;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onFocus?: () => void;
  onBlur?: (v: string) => void;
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
      onBlur={(e) => onBlur?.(e.target.value)}
      className={cn(
        "block w-full resize-none overflow-hidden border-0 bg-transparent p-0 outline-none placeholder:text-faint focus:bg-paper-2/60",
        lang === "ar" && "font-[family-name:var(--font-plex-ar)]",
        className,
      )}
    />
  );
}

type Props = {
  row: ArticleRow;
  update: (patch: Partial<ArticleRow>) => void;
  /** Reports the article's uploaded photos and videos (for the cover picker) */
  onMediaChange?: (media: MediaRow[]) => void;
};

/**
 * Article editor laid out like a word processor's two-page view: the English
 * article is typed on the left page and the Arabic article on the right page.
 * Photos and videos are added from the toolbar, straight into the text; each
 * is uploaded once and shown on both pages with a caption per language.
 */
export default function ArticleDocument({ row, update, onMediaChange }: Props) {
  const body = row.body.length ? row.body : [{ type: "p" as const, en: "", ar: "" }];
  const online = useOnline();
  const [current, setCurrent] = useState<number | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [pending, setPending] = useState<Record<string, { url: string; type: string }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLTextAreaElement>());
  const fileInput = useRef<HTMLInputElement>(null);
  const insertTarget = useRef<{ index: number; replace: boolean }>({ index: 0, replace: false });
  const [pendingFocus, setPendingFocus] = useState<{ key: string; atEnd: boolean } | null>(null);

  // Latest values for async callbacks (uploads finish after other edits).
  const latest = useRef({ row, update, onMediaChange });
  useLayoutEffect(() => {
    latest.current = { row, update, onMediaChange };
  });
  const bodyNow = () => (latest.current.row.body.length ? latest.current.row.body : [{ type: "p" as const, en: "", ar: "" }]);

  const setMediaList = useCallback((fn: (prev: MediaRow[]) => MediaRow[]) => {
    setMedia((prev) => {
      const next = fn(prev);
      queueMicrotask(() => latest.current.onMediaChange?.(next));
      return next;
    });
  }, []);

  /* Load this article's files, and files still waiting on this computer */
  const loadPending = useCallback(async () => {
    const list: PendingFile[] = await listPending("articles", row.id).catch(() => []);
    setPending((old) => {
      Object.values(old).forEach((p) => URL.revokeObjectURL(p.url));
      return Object.fromEntries(list.map((p) => [p.key, { url: URL.createObjectURL(p.blob), type: p.type }]));
    });
    return list;
  }, [row.id]);

  useEffect(() => {
    let cancelled = false;
    listMedia("articles", row.id)
      .then((m) => !cancelled && setMediaList(() => m))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [row.id, setMediaList]);

  /* Upload waiting files when online, and swap them into the text */
  const flush = useCallback(async () => {
    const list = await loadPending();
    if (!navigator.onLine || !list.length) return;
    for (const p of list) {
      try {
        const m = await uploadMedia(new File([p.blob], p.name, { type: p.type }), { table: "articles", id: row.id });
        await deletePending(p.key);
        setMediaList((prev) => [...prev, m]);
        const next = bodyNow().map((b) => (b.type === "image" && b.media_id === PENDING + p.key ? { ...b, media_id: m.id } : b));
        latest.current.update({ body: next });
      } catch (e) {
        if (isNetworkError(e)) break;
        setError(`${p.name}: ${(e as Error).message}`);
      }
    }
    await loadPending();
  }, [row.id, loadPending, setMediaList]);

  useEffect(() => {
    const t = window.setTimeout(() => void flush(), 0);
    return () => window.clearTimeout(t);
  }, [online, flush]);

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

  /* ---------- Editing the text ---------- */
  const setBody = (next: Block[]) => update({ body: next });
  const setBlock = (i: number, b: Block) => setBody(body.map((x, j) => (j === i ? b : x)));
  const insertAt = (i: number, b: Block, focusLang: Lang = lang) => {
    setBody([...body.slice(0, i), b, ...body.slice(i)]);
    setCurrent(i);
    if (b.type !== "image") setPendingFocus({ key: `${i}-${focusLang}`, atEnd: false });
  };
  const removeAt = async (i: number) => {
    const b = body[i];
    const next = body.filter((_, j) => j !== i);
    const stillUsed = b.type === "image" && next.some((x) => x.type === "image" && x.media_id === b.media_id);
    const wasCover = b.type === "image" && !stillUsed && row.cover_media_id === b.media_id;
    update({ body: next.length ? next : [{ type: "p", en: "", ar: "" }], ...(wasCover ? { cover_media_id: null } : {}) });
    setCurrent(null);
    // A removed photo is deleted too, unless it is still used elsewhere.
    if (b.type === "image" && !next.some((x) => x.type === "image" && x.media_id === b.media_id)) {
      if (b.media_id.startsWith(PENDING)) {
        await deletePending(b.media_id.slice(PENDING.length)).catch(() => {});
        await loadPending();
      } else {
        const m = media.find((x) => x.id === b.media_id);
        if (m) {
          await deleteMedia(m).catch(() => {});
          setMediaList((prev) => prev.filter((x) => x.id !== m.id));
        }
      }
    }
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= body.length) return;
    const next = [...body];
    [next[i], next[j]] = [next[j], next[i]];
    setBody(next);
    setCurrent(j);
  };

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
      void removeAt(i);
      if (i > 0) setPendingFocus({ key: `${i - 1}-${l}`, atEnd: true });
    }
  };

  /* ---------- Photos and videos ---------- */
  const pickFiles = (index: number, replace = false) => {
    insertTarget.current = { index, replace };
    fileInput.current?.click();
  };

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const { index, replace } = insertTarget.current;
    const ids: string[] = [];
    for (const f of [...files].filter((x) => x.type.startsWith("image/") || x.type.startsWith("video/"))) {
      if (f.type.startsWith("video/") && f.size > MAX_UPLOAD_BYTES) {
        setError(`${f.name} is larger than 50 MB. Compress the video or use a shorter clip.`);
        continue;
      }
      setBusy(`Uploading ${f.name}…`);
      try {
        if (!navigator.onLine) throw new Error("offline");
        const m = await uploadMedia(f, { table: "articles", id: row.id });
        setMediaList((prev) => [...prev, m]);
        ids.push(m.id);
      } catch (e) {
        if (!isNetworkError(e)) {
          setError(`${f.name}: ${(e as Error).message}`);
          continue;
        }
        // Offline: keep the file on this computer; it uploads when the connection returns.
        const key = await addPending({ table: "articles", ownerId: row.id, fileType: f.type.startsWith("video/") ? "video" : "photo", name: f.name, type: f.type, blob: f });
        ids.push(PENDING + key);
      }
    }
    setBusy(null);
    await loadPending();
    if (!ids.length) return;
    const now = bodyNow();
    const blocks: Block[] = ids.map((media_id) => ({ type: "image", media_id }));
    const next = replace ? [...now.slice(0, index), ...blocks, ...now.slice(index + 1)] : [...now.slice(0, index), ...blocks, ...now.slice(index)];
    latest.current.update({ body: next });
    setCurrent(index);
    if (fileInput.current) fileInput.current.value = "";
  }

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
              setCurrent(null);
              setLang(l);
            }}
          />
        </div>
      ))}
    </div>
  );

  const toolBtn = "h-8 px-2.5 text-sm text-ink-2 hover:bg-paper-2 disabled:opacity-35 disabled:hover:bg-transparent";

  /* "Mark as keyword": takes the text selected in the page being typed in. */
  const markKeyword = () => {
    const el = document.activeElement;
    const selected = el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement ? el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0) : (window.getSelection()?.toString() ?? "");
    const k = normalizeKeyword(selected);
    if (!k) {
      setBusy(null);
      setError("Select a word or phrase in the text first, then press “Mark as keyword”.");
      return;
    }
    const list = row.keywords ?? [];
    if (list.includes(k)) {
      setError(null);
      setBusy(`“${k}” is already a keyword.`);
      return;
    }
    update({ keywords: addKeyword(list, k) });
    setError(null);
    setBusy(`Keyword added: “${k}”`);
    window.setTimeout(() => setBusy(null), 2500);
  };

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
        <button type="button" className={cn(toolBtn, "font-medium text-ink")} onClick={() => pickFiles(insertIndex)} disabled={Boolean(busy)}>
          + Photo / video
        </button>
        <span className="mx-1 h-5 w-px bg-line" />
        {/* onMouseDown keeps the text selection while the button is pressed */}
        <button type="button" className={cn(toolBtn, "font-medium text-ink")} onMouseDown={(e) => e.preventDefault()} onClick={markKeyword} title="Select a word or phrase, then press to add it to the keywords">
          # Mark as keyword
        </button>
        <span className="mx-1 h-5 w-px bg-line" />
        <button type="button" className={toolBtn} disabled={current === null || current === 0} onClick={() => current !== null && move(current, -1)} aria-label="Move up">
          ↑
        </button>
        <button type="button" className={toolBtn} disabled={current === null || current === body.length - 1} onClick={() => current !== null && move(current, 1)} aria-label="Move down">
          ↓
        </button>
        <button type="button" className={cn(toolBtn, "text-rust")} disabled={current === null} onClick={() => current !== null && void removeAt(current)}>
          Delete
        </button>
        <span className="ms-auto hidden text-xs text-faint 2xl:block">Enter = new paragraph · Shift+Enter = new line</span>
        <input ref={fileInput} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden onChange={(e) => void onFiles(e.target.files)} />
      </div>
      {(busy || error) && <p className={cn("mt-2 text-sm", error ? "text-rust" : "text-muted")}>{error ?? busy}</p>}

      {/* Canvas with the two pages */}
      <div className="doc-canvas mt-3 px-3 py-5 sm:px-6 sm:py-8">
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
                <div key={i} className={cn("relative", current === i && "outline outline-1 -outline-offset-1 outline-sand")} onFocusCapture={() => setCurrent(i)}>
                  {b.type === "image" ? (
                    <MediaRowView
                      id={b.media_id}
                      media={media.find((m) => m.id === b.media_id)}
                      pending={b.media_id.startsWith(PENDING) ? pending[b.media_id.slice(PENDING.length)] : undefined}
                      isCover={row.cover_media_id === b.media_id}
                      onSelect={() => setCurrent(i)}
                      onReplace={() => pickFiles(i, true)}
                      onMakeCover={() => update({ cover_media_id: b.media_id })}
                      onRemoveCover={() => update({ cover_media_id: null })}
                      onRemove={() => {
                        if (window.confirm("Delete this photo or video from the article?")) void removeAt(i);
                      }}
                      onCaption={(patch) => {
                        setMediaList((prev) => prev.map((m) => (m.id === b.media_id ? { ...m, ...patch } : m)));
                      }}
                      onSaveCaption={(patch) => void updateMedia(b.media_id, patch).catch((e) => setError((e as Error).message))}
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

/** A photo or video in the text: one file, shown on both pages, with a caption typed under each page's copy. */
function MediaRowView({
  id,
  media,
  pending,
  isCover,
  onSelect,
  onReplace,
  onMakeCover,
  onRemoveCover,
  onRemove,
  onCaption,
  onSaveCaption,
}: {
  id: string;
  media?: MediaRow;
  pending?: { url: string; type: string };
  isCover: boolean;
  onSelect: () => void;
  onReplace: () => void;
  onMakeCover: () => void;
  onRemoveCover: () => void;
  onRemove: () => void;
  onCaption: (patch: Partial<MediaRow>) => void;
  onSaveCaption: (patch: Partial<MediaRow>) => void;
}) {
  const url = media?.file_url ?? pending?.url;
  const isVideo = media ? media.file_type === "video" : pending?.type.startsWith("video/");

  const page = (l: Lang) => {
    const field = l === "en" ? "caption_en" : "caption_ar";
    return (
      <div key={l} className={cn(`page-${l} relative min-w-0 [--pad:1.5rem] sm:[--pad:3rem] lg:[--pad:3.5rem]`, PAGE_PAD)}>
        <button type="button" onClick={onSelect} className="relative block aspect-[4/3] w-full overflow-hidden bg-paper-3" aria-label="Select">
          {url ? (
            isVideo ? (
              <video src={url} muted controls={l === "en"} preload="metadata" className="size-full object-cover" />
            ) : media ? (
              <Image src={url} alt="" fill sizes="540px" className="object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="" className="size-full object-cover" />
            )
          ) : (
            <span className="hatch grid size-full place-items-center text-sm text-muted">{id ? "…" : ""}</span>
          )}
          {pending && <span className="absolute inset-x-0 bottom-0 bg-[#c48a2c]/90 px-2 py-1 text-xs text-paper">Saved on this computer. Uploads when online</span>}
        </button>
        {l === "en" && (
          <>
            {/* Delete */}
            <span
              role="button"
              tabIndex={0}
              onClick={onRemove}
              onKeyDown={(e) => e.key === "Enter" && onRemove()}
              className="absolute end-[calc(var(--pad,1.5rem)+0.5rem)] top-2 z-10 grid size-8 cursor-pointer place-items-center rounded-full bg-ink/85 text-lg leading-none text-paper shadow transition-colors hover:bg-red"
              title="Delete this photo"
              aria-label="Delete this photo"
            >
              ×
            </span>
            {/* Cover on / off */}
            {!isVideo && media && (
              <span
                role="button"
                tabIndex={0}
                onClick={isCover ? onRemoveCover : onMakeCover}
                onKeyDown={(e) => e.key === "Enter" && (isCover ? onRemoveCover() : onMakeCover())}
                className={cn(
                  "absolute start-[calc(var(--pad,1.5rem)+0.5rem)] top-2 z-10 flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow transition-colors",
                  isCover ? "bg-red text-paper hover:bg-ink" : "bg-paper/95 text-ink hover:bg-ink hover:text-paper",
                )}
                title={isCover ? "This is the cover. Press to stop using it as the cover." : "Use this photo as the article's cover"}
              >
                {isCover ? "✓ Cover" : "Set as cover"}
              </span>
            )}
          </>
        )}
        {media && (
          <input
            value={media[field]}
            onChange={(e) => onCaption({ [field]: e.target.value })}
            onBlur={(e) => onSaveCaption({ [field]: e.target.value })}
            placeholder={l === "en" ? "Caption (optional)" : "التعليق (اختياري)"}
            dir={l === "ar" ? "rtl" : "ltr"}
            className={cn("mt-2 h-8 w-full border-0 border-b border-dashed border-line-strong bg-transparent text-[0.8125rem] text-muted outline-none focus:border-solid focus:border-ink", l === "ar" && "font-[family-name:var(--font-plex-ar)]")}
          />
        )}
        {media && l === "en" && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <input
              value={media.credit}
              onChange={(e) => onCaption({ credit: e.target.value })}
              onBlur={(e) => onSaveCaption({ credit: e.target.value })}
              placeholder="Credit (optional)"
              className="h-7 min-w-0 flex-1 border-0 border-b border-dashed border-line-strong bg-transparent text-faint outline-none focus:border-ink"
            />
            <button type="button" onClick={onReplace} className="text-muted underline hover:text-ink">
              Replace
            </button>
          </div>
        )}
      </div>
    );
  };

  return <div className="grid lg:grid-cols-2 lg:gap-x-6">{(["en", "ar"] as const).map(page)}</div>;
}
