"use client";

import { useEffect, useRef, useState } from "react";
import type { ContentTable } from "@/types/content";
import type { MediaRow, ProjectRow } from "@/types/database.types";
import { deleteMedia, getMediaRows, uploadMedia } from "@/lib/admin/api";
import { slugify } from "@/lib/admin/defaults";
import { cn } from "@/lib/utils";
import { Label, TextInput } from "./fields";

/** Web address of the record. Generated from the English title until edited by hand. */
export function SlugField({ value, onChange, path, onTouch }: { value: string; onChange: (v: string) => void; path: string; onTouch: () => void }) {
  return (
    <TextInput
      label="Web address (slug)"
      value={value}
      onChange={(v) => {
        onTouch();
        onChange(slugify(v.replace(/\s+/g, "-")) + (v.endsWith("-") ? "-" : ""));
      }}
      hint={`/${path}/${value || "…"}`}
      placeholder="generated from the English title"
      mono
      dir="ltr"
    />
  );
}

export function ChipSelect({ label, options, value, onChange }: { label: string; options: [string, string][]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset>
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([v, l]) => {
          const on = value.includes(v);
          return (
            <button
              key={v}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== v) : [...value, v])}
              className={cn("h-8 border px-2.5 text-sm transition-colors", on ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper hover:border-ink")}
            >
              {l}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function DateField({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string | null) => void }) {
  return (
    <label className="block">
      <Label hint="Set automatically when first published">{label}</Label>
      <input
        type="date"
        value={value ? value.slice(0, 10) : ""}
        onChange={(e) => onChange(e.target.value ? new Date(`${e.target.value}T12:00:00Z`).toISOString() : null)}
        className="h-11 w-full border border-line-strong bg-paper px-3 outline-none focus:border-ink"
      />
    </label>
  );
}

export function SourcesEditor({ value, onChange }: { value: { label: string; url?: string }[]; onChange: (v: { label: string; url?: string }[]) => void }) {
  const set = (i: number, p: Partial<{ label: string; url: string }>) => onChange(value.map((s, j) => (j === i ? { ...s, ...p } : s)));
  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input value={s.label} onChange={(e) => set(i, { label: e.target.value })} placeholder="Source (book, archive, interview…)" className="h-10 border border-line-strong bg-paper px-3 text-sm outline-none focus:border-ink" dir="auto" />
          <input value={s.url ?? ""} onChange={(e) => set(i, { url: e.target.value })} placeholder="Link (optional)" className="h-10 border border-line-strong bg-paper px-3 font-mono text-sm outline-none focus:border-ink" dir="ltr" />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="h-10 px-2 text-sm text-rust underline">
            Remove
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { label: "", url: "" }])} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink">
        + Add source
      </button>
    </div>
  );
}

export function TeamEditor({ value, onChange }: { value: ProjectRow["team"]; onChange: (v: ProjectRow["team"]) => void }) {
  const set = (i: number, p: Partial<ProjectRow["team"][number]>) => onChange(value.map((m, j) => (j === i ? { ...m, ...p } : m)));
  const input = "h-10 min-w-0 border border-line-strong bg-paper px-3 text-sm outline-none focus:border-ink";
  return (
    <div className="space-y-3">
      {value.map((m, i) => (
        <div key={i} className="grid gap-2 border border-line p-2 sm:grid-cols-2">
          <input value={m.name_en} onChange={(e) => set(i, { name_en: e.target.value })} placeholder="Name (English)" className={input} />
          <input value={m.name_ar} onChange={(e) => set(i, { name_ar: e.target.value })} placeholder="الاسم (عربي)" dir="rtl" className={cn(input, "font-[family-name:var(--font-plex-ar)]")} />
          <input value={m.role_en} onChange={(e) => set(i, { role_en: e.target.value })} placeholder="Role (English)" className={input} />
          <input value={m.role_ar} onChange={(e) => set(i, { role_ar: e.target.value })} placeholder="الدور (عربي)" dir="rtl" className={cn(input, "font-[family-name:var(--font-plex-ar)]")} />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="justify-self-start text-sm text-rust underline sm:col-span-2">
            Remove member
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { name_en: "", name_ar: "", role_en: "", role_ar: "" }])} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink">
        + Add team member
      </button>
    </div>
  );
}

/** Upload or replace the downloadable PDF of a publication. */
export function PdfField({ table, ownerId, value, onChange }: { table: ContentTable; ownerId: string; value: string | null; onChange: (id: string | null) => void }) {
  const [loaded, setFile] = useState<MediaRow | null>(null);
  const file = loaded && loaded.id === value ? loaded : null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!value) return;
    getMediaRows([value])
      .then((r) => setFile(r[0] ?? null))
      .catch(() => {});
  }, [value]);

  async function upload(f: File | undefined) {
    if (!f) return;
    if (f.type !== "application/pdf") return setError("Please choose a PDF file.");
    setBusy(true);
    setError(null);
    try {
      const m = await uploadMedia(f, { table, id: ownerId }, "pdf");
      if (file) await deleteMedia(file);
      setFile(m);
      onChange(m.id);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {file ? (
        <div className="flex flex-wrap items-center gap-3 border border-line bg-paper px-3 py-2 text-sm">
          <span className="font-mono text-xs text-faint">PDF</span>
          <a href={file.file_url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate underline">
            {file.storage_path?.split("/").pop()}
          </a>
          <button
            type="button"
            onClick={async () => {
              await deleteMedia(file);
              setFile(null);
              onChange(null);
            }}
            className="text-rust underline"
          >
            Remove
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted">No PDF yet — visitors see “PDF not available yet”.</p>
      )}
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink disabled:opacity-50">
        {busy ? "Uploading…" : file ? "Replace PDF" : "Upload PDF"}
      </button>
      <input ref={input} type="file" accept="application/pdf" hidden onChange={(e) => void upload(e.target.files?.[0])} />
      {error && <p className="text-sm text-rust">{error}</p>}
    </div>
  );
}
