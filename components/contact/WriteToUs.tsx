"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Locale } from "@/types/content";
import type { Dictionary } from "@/lib/i18n/en";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";
import { CloseIcon } from "@/components/ui/Icons";

export const EMAIL = "urbanmakhzan@gmail.com";
/** Opens a new message in Gmail in the browser, whatever mail app the computer has set up. */
export const GMAIL_COMPOSE = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;

type Labels = { write: Dictionary["write"]; form: Dictionary["about"]["form"]; close: string };

const Ctx = createContext<{ open: (subject?: string) => void }>({ open: () => {} });

/** Opens the "Write to us" window from anywhere on the site. */
export const useWriteToUs = () => useContext(Ctx);

export function WriteToUsProvider({ locale, labels, children }: { locale: Locale; labels: Labels; children: React.ReactNode }) {
  const [open, setOpen] = useState<{ subject?: string } | null>(null);
  const openFn = useCallback((subject?: string) => setOpen({ subject }), []);
  return (
    <Ctx.Provider value={{ open: openFn }}>
      {children}
      {open && <WriteToUsDialog locale={locale} labels={labels} initialSubject={open.subject} onClose={() => setOpen(null)} />}
    </Ctx.Provider>
  );
}

/** A button that opens the window (usable inside server-rendered pages). */
export function WriteToUsButton({ className, children, subject }: { className?: string; children: React.ReactNode; subject?: string }) {
  const { open } = useWriteToUs();
  return (
    <button type="button" onClick={() => open(subject)} className={className}>
      {children}
    </button>
  );
}

/** The email address with "Open in Gmail" and "Copy address" (no dependency on the computer's mail app). */
export function EmailLinks({ labels, className }: { labels: Dictionary["write"]; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}>
      <span dir="ltr">{EMAIL}</span>
      <a href={GMAIL_COMPOSE} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:no-underline">
        {labels.gmail}
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(EMAIL);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard blocked: the address is visible to copy by hand */
          }
        }}
        className="underline underline-offset-4 hover:no-underline"
      >
        {copied ? labels.copied : labels.copy}
      </button>
    </div>
  );
}

function WriteToUsDialog({ locale, labels, initialSubject, onClose }: { locale: Locale; labels: Labels; initialSubject?: string; onClose: () => void }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const first = useRef<HTMLInputElement>(null);
  const { write, form } = labels;

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("website")) {
      setState("sent"); // filled by bots only
      return;
    }
    setState("sending");
    try {
      if (!isSupabaseConfigured) throw new Error("not configured");
      const res = await fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
        method: "POST",
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({
          name: String(f.get("name")).trim().slice(0, 200),
          email: String(f.get("email")).trim().slice(0, 200),
          subject: String(f.get("subject")).slice(0, 120),
          message: String(f.get("message")).trim().slice(0, 5000),
          locale,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
    } catch {
      setState("error");
    }
  }

  const field = "mt-1.5 block w-full rounded-xl border border-line bg-white px-4 py-3 text-[0.9375rem] outline-none transition-colors placeholder:text-faint focus:border-ink";

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="write-title">
      <div className="slide-up flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-paper shadow-2xl sm:max-w-xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-6 sm:px-8 sm:pt-8">
          <div>
            <h2 id="write-title" className="text-2xl font-medium tracking-tight sm:text-3xl">
              {write.title}
            </h2>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{write.intro}</p>
          </div>
          <button type="button" onClick={onClose} className="-me-2 grid size-10 shrink-0 place-items-center rounded-full hover:bg-paper-2" aria-label={labels.close}>
            <CloseIcon />
          </button>
        </div>

        <div className="overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 sm:pb-8">
          {state === "sent" ? (
            <div className="py-6">
              <p className="text-lg leading-relaxed">{write.sent}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={() => setState("idle")} className="btn btn-outline">
                  {write.another}
                </button>
                <button type="button" onClick={onClose} className="btn btn-dark">
                  {labels.close}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-ink-2">
                  {form.name}
                  <input ref={first} name="name" required maxLength={200} autoComplete="name" className={field} />
                </label>
                <label className="block text-sm text-ink-2">
                  {form.email}
                  <input name="email" type="email" required maxLength={200} autoComplete="email" dir="ltr" className={field} />
                </label>
              </div>
              <label className="block text-sm text-ink-2">
                {form.subject}
                <select name="subject" defaultValue={initialSubject ?? form.subjects[0]} className={field}>
                  {form.subjects.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm text-ink-2">
                {form.message}
                <textarea name="message" required maxLength={5000} rows={5} className={cn(field, "resize-y")} />
              </label>
              {/* Spam trap, invisible to people */}
              <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              {state === "error" && <p className="text-sm text-rust">{write.error}</p>}
              <button disabled={state === "sending"} className="btn btn-dark mt-1 w-full justify-center disabled:opacity-60 sm:w-auto sm:justify-self-start">
                {state === "sending" ? write.sending : form.send}
              </button>
              <div className="mt-2 border-t border-line pt-4 text-sm text-muted">
                <p className="mb-1.5">{write.emailUs}</p>
                <EmailLinks labels={write} className="text-ink-2" />
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
