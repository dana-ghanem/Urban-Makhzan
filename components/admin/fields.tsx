"use client";

import type { StatusRow } from "@/types/database.types";
import type { SyncState } from "@/lib/admin/useRecordEditor";
import { cn } from "@/lib/utils";

/** Card-style group of fields within an editor. */
export function Panel({ title, description, children, className }: { title: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-paper", className)}>
      <header className="border-b border-line px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
      </header>
      <div className="space-y-5 p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-3">
      <span className="text-xs font-semibold uppercase tracking-wider text-ink-2">{children}</span>
      {hint && <span className="text-xs text-faint">{hint}</span>}
    </span>
  );
}

const inputCls = "w-full border border-line-strong bg-paper px-3 text-[0.9375rem] outline-none transition-colors hover:border-ink focus:border-ink";

export function TextInput({
  label,
  value,
  onChange,
  hint,
  placeholder,
  dir,
  type = "text",
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  dir?: "ltr" | "rtl";
  type?: string;
  mono?: boolean;
}) {
  return (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} dir={dir} className={cn(inputCls, "h-11", mono && "font-mono text-sm")} />
    </label>
  );
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "h-11")}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * The same field in English and Arabic, side by side (stacked on phones).
 * Arabic inputs are right-to-left with Arabic type.
 */
export function Bilingual({
  label,
  en,
  ar,
  onChange,
  multiline,
  rows = 4,
  hint,
}: {
  label: string;
  en: string;
  ar: string;
  onChange: (lang: "en" | "ar", value: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
}) {
  return (
    <fieldset>
      <Label hint={hint}>{label}</Label>
      <div className="grid gap-2 md:grid-cols-2">
        {(["en", "ar"] as const).map((lang) => {
          const common = {
            value: lang === "en" ? en : ar,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(lang, e.target.value),
            dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
            lang,
            "aria-label": `${label} (${lang === "en" ? "English" : "Arabic"})`,
            className: cn(inputCls, lang === "ar" && "font-[family-name:var(--font-plex-ar)] text-base", multiline ? "resize-y py-2.5 leading-relaxed" : "h-11"),
          };
          return (
            <div key={lang} className="relative">
              <span className={cn("pointer-events-none absolute top-2 z-10 text-[0.625rem] font-semibold tracking-wider text-faint", lang === "ar" ? "left-2" : "right-2")}>{lang.toUpperCase()}</span>
              {multiline ? <textarea rows={rows} {...common} /> : <input {...common} />}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

const statusStyle: Record<StatusRow, string> = {
  draft: "border-line-strong text-muted",
  published: "border-[#4f7a55] text-[#3b5f40] bg-[#4f7a55]/10",
};

export function StatusBadge({ status, className }: { status: StatusRow; className?: string }) {
  return <span className={cn("inline-flex items-center border px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wider", statusStyle[status], className)}>{status}</span>;
}

export function SyncIndicator({ state, online, lastSynced, inDatabase, published }: { state: SyncState; online: boolean; lastSynced: Date | null; inDatabase: boolean; published: boolean }) {
  const time = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  let text: string;
  let dot: string;
  if (state === "syncing") [text, dot] = ["Uploading…", "bg-[#c48a2c] animate-pulse"];
  else if (state === "error") [text, dot] = ["Not saved online, see the message", "bg-rust"];
  else if (state === "local" && !online) [text, dot] = ["Offline · saved on this computer", "bg-[#c48a2c]"];
  else if (state === "local" && published) [text, dot] = ["Unpublished changes · saved on this computer", "bg-[#c48a2c]"];
  else if (state === "local") [text, dot] = ["Saved on this computer · uploading…", "bg-[#c48a2c]"];
  else if (!inDatabase) [text, dot] = ["Not saved yet. Start typing", "bg-line-strong"];
  else [text, dot] = [lastSynced ? `Saved online · ${time(lastSynced)}` : "Saved online", "bg-[#4f7a55]"];
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted" role="status" aria-live="polite">
      <span className={cn("size-2 shrink-0 rounded-full", dot)} />
      {text}
    </span>
  );
}
