"use client";

import { useState } from "react";
import { addKeyword } from "@/lib/admin/keywords";

/**
 * Keywords as removable chips. Items sharing keywords are shown to visitors
 * as related articles, publications and projects.
 */
export default function KeywordsField({ value, onChange, hint }: { value: string[]; onChange: (v: string[]) => void; hint?: string }) {
  const [text, setText] = useState("");
  const add = () => {
    const next = text
      .split(/[,،\n]/)
      .reduce((list, part) => addKeyword(list, part), value);
    if (next !== value) onChange(next);
    setText("");
  };
  return (
    <div className="space-y-2.5">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((k) => (
            <li key={k} className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-paper ps-3 text-sm" dir="auto">
              {k}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== k))} className="grid size-7 place-items-center rounded-full text-muted hover:text-rust" aria-label={`Remove ${k}`}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder="Add a keyword and press Enter"
        dir="auto"
        className="h-10 w-full border border-line-strong bg-paper px-3 text-sm outline-none focus:border-ink"
      />
      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}
