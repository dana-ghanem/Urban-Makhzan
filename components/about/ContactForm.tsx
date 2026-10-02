"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/en";

const TO = "urbanmakhzan@gmail.com";

/** Contact form that opens the visitor's email app with the message ready to send. */
export default function ContactForm({ t }: { t: Dictionary["about"]["form"] }) {
  const [sent, setSent] = useState(false);

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
        window.location.href = `mailto:${TO}?subject=${encodeURIComponent(`[Urban Makhzan] ${f.get("subject")}`)}&body=${encodeURIComponent(body)}`;
        setSent(true);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.name}>
          <input name="name" required autoComplete="name" className="input" />
        </Field>
        <Field label={t.email}>
          <input name="email" type="email" required autoComplete="email" className="input" dir="ltr" />
        </Field>
      </div>
      <Field label={t.subject}>
        <select name="subject" className="input">
          {t.subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <Field label={t.message}>
        <textarea name="message" required rows={6} className="input resize-y py-3" />
      </Field>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button className="btn btn-dark justify-center">{t.send}</button>
        {sent && <p className="text-sm text-olive">{t.sent}</p>}
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow mb-2 block text-faint">{label}</span>
      {children}
    </label>
  );
}
