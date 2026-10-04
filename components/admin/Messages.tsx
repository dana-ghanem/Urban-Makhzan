"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/admin/api";
import { cn } from "@/lib/utils";

type Message = { id: number; name: string; email: string; subject: string; message: string; locale: string | null; handled: boolean; created_at: string };

/** Gmail compose window with the reply already addressed. */
const replyHref = (m: Message) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(m.email)}&su=${encodeURIComponent(`Re: ${m.subject || "Urban Makhzan"}`)}`;

/** Messages sent from the website's "Write to us" window. */
export default function Messages() {
  const [items, setItems] = useState<Message[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHandled, setShowHandled] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    db()
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data, error: e }) => {
        if (e) setError(e.message);
        else setItems((data ?? []) as Message[]);
      });
  }, []);

  const update = async (m: Message, handled: boolean) => {
    setItems((list) => list?.map((x) => (x.id === m.id ? { ...x, handled } : x)) ?? list);
    await db().from("contact_messages").update({ handled }).eq("id", m.id);
  };
  const remove = async (m: Message) => {
    setItems((list) => list?.filter((x) => x.id !== m.id) ?? list);
    await db().from("contact_messages").delete().eq("id", m.id);
  };

  const newCount = items?.filter((m) => !m.handled).length ?? 0;
  const visible = (items ?? []).filter((m) => showHandled || !m.handled);

  return (
    <section className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b hairline px-5 py-4 sm:px-6">
        <div>
          <h2 className="eyebrow flex items-center gap-2.5 text-ink">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            Messages {newCount > 0 && <span className="rounded-full bg-red px-2 py-0.5 text-[0.625rem] tracking-wider text-paper">{newCount} new</span>}
          </h2>
          <p className="mt-1 text-xs text-muted">Sent from “Write to us” on the website</p>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={showHandled} onChange={(e) => setShowHandled(e.target.checked)} />
          Show answered
        </label>
      </header>

      {error ? (
        <p className="px-6 py-5 text-sm text-muted">
          {/contact_messages|schema cache|does not exist/i.test(error) ? "The inbox is not set up yet: run supabase/upgrade-messages.sql once in Supabase → SQL Editor." : `Could not load messages (${error}).`}
        </p>
      ) : !items ? (
        <p className="px-6 py-5 text-sm text-muted">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="px-6 py-5 text-sm text-muted">{items.length ? "No new messages." : "No messages yet."}</p>
      ) : (
        <ul className="divide-y divide-line">
          {visible.map((m) => (
            <li key={m.id} className={cn("px-5 py-4 sm:px-6", m.handled && "opacity-60")}>
              <button type="button" onClick={() => setOpenId(openId === m.id ? null : m.id)} className="flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-start">
                <span className="min-w-0">
                  <span className="font-serif text-[1.0625rem]">{m.name}</span>
                  <span className="ms-2 text-sm text-muted">{m.subject}</span>
                </span>
                <span className="text-xs text-faint">{new Date(m.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span>
              </button>
              <p className={cn("mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink-2", openId !== m.id && "line-clamp-2")} dir="auto">
                {m.message}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="text-muted" dir="ltr">
                  {m.email}
                </span>
                <a href={replyHref(m)} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:no-underline">
                  Reply in Gmail
                </a>
                <button type="button" onClick={() => update(m, !m.handled)} className="underline underline-offset-4 hover:no-underline">
                  {m.handled ? "Mark as new" : "Mark as answered"}
                </button>
                <button type="button" onClick={() => remove(m)} className="text-red underline underline-offset-4 hover:no-underline">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
