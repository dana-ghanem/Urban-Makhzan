"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { AdminRow } from "@/types/database.types";
import { currentAdmin, listAll, type ListItem } from "@/lib/admin/api";
import { editHref, tableLabel } from "@/lib/admin/defaults";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useOnline } from "@/lib/admin/useRecordEditor";
import { cn, normalize } from "@/lib/utils";
import {
  ArticleIcon,
  BookIcon,
  CloseIcon,
  MapIcon,
  MenuIcon,
  ProjectIcon,
  SearchIcon,
} from "@/components/ui/Icons";
import SetupNotice from "./SetupNotice";
import { StatusBadge } from "./fields";

const AdminContext = createContext<AdminRow | null>(null);

/** The search typed in the top bar while on a list page (Sites, Articles…); the list filters by it. */
const ListSearchContext = createContext<{
  query: string;
  setQuery: (q: string) => void;
}>({ query: "", setQuery: () => {} });
export const useListSearch = () => useContext(ListSearchContext);

const LIST_PAGES = ["sites", "articles", "publications", "projects"] as const;

/** The signed-in admin (name, email, role). */
export const useAdmin = () => useContext(AdminContext);

const nav = [
  { href: "/adchanges/dashboard", label: "Dashboard", icon: GridIcon },
  { href: "/adchanges/sites", label: "Sites", icon: MapIcon },
  { href: "/adchanges/articles", label: "Articles", icon: ArticleIcon },
  { href: "/adchanges/publications", label: "Publications", icon: BookIcon },
  { href: "/adchanges/projects", label: "Projects", icon: ProjectIcon },
];

/** Two initials from the admin's name (or email). */
export function initials(admin: AdminRow | null) {
  const source = (admin?.name || admin?.email || "UM").replace(/@.*/, "");
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return (
    (parts[0]?.[0] ?? "U") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "M")
  ).toUpperCase();
}

/** Authenticated frame for every admin page: checks the session and the admins table. */
export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminRow | null>(null);
  const [state, setState] = useState<"checking" | "ready" | "unconfigured">(
    isSupabaseConfigured ? "checking" : "unconfigured",
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [listQuery, setListQuery] = useState("");
  const online = useOnline();
  // On a list page the top bar searches that list; elsewhere it searches everything.
  const listPage = LIST_PAGES.find((t) => pathname === `/adchanges/${t}`);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    currentAdmin()
      .then((a) => {
        if (cancelled) return;
        if (!a) router.replace("/adchanges/login");
        else {
          setAdmin(a);
          setState("ready");
        }
      })
      .catch(() => !cancelled && router.replace("/adchanges/login"));
    return () => {
      cancelled = true;
    };
  }, [router]);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setListQuery("");
  }

  if (state === "unconfigured") {
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <h1 className="display text-4xl">Urban Makhzan admin</h1>
        <SetupNotice className="mt-8" />
      </div>
    );
  }
  if (state === "checking" || !admin) {
    return (
      <div className="grid min-h-dvh place-items-center text-sm text-muted">
        Checking your session…
      </div>
    );
  }

  const signOut = async () => {
    localStorage.removeItem("um:admin");
    await getBrowserClient()?.auth.signOut();
    router.replace("/adchanges/login");
  };

  const sidebar = (
    <nav className="relative flex h-full flex-col">
      {/* Sketch of the minaret and old town, drawn into the sidebar background */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[34%] [@media(max-height:620px)]:hidden"
        aria-hidden
      >
        <Image
          src="/dashboard/sidebar-sketch.png"
          alt=""
          fill
          sizes="264px"
          quality={80}
          loading="eager"
          className="object-contain object-bottom opacity-45"
        />
      </div>
      <div className="relative px-7 pb-6 pt-8">
        <Link href="/adchanges/dashboard" className="block">
          <Image
            src="/brand/logo-light.png"
            alt="Urban Makhzan"
            width={784}
            height={332}
            className="h-11 w-auto"
          />
        </Link>
        <p className="eyebrow mt-5 !text-[0.625rem] text-paper/45">
          Write · Publish · Connect
        </p>
      </div>
      <ul className="relative space-y-0.5 py-4">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "relative flex items-center gap-3.5 px-7 py-3 text-[0.9375rem] transition-colors",
                  active
                    ? "bg-paper/[0.07] text-paper"
                    : "text-paper/60 hover:bg-paper/[0.04] hover:text-paper",
                )}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <span
                    className="absolute inset-y-2 start-0 w-[3px] bg-red"
                    aria-hidden
                  />
                )}
                <Icon size={18} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex-1" />
      <div className="relative space-y-1 px-4 py-3 text-sm">
        <a
          href="/en"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3.5 px-3 py-2.5 text-paper/60 transition-colors hover:text-paper"
        >
          <GlobeIcon /> View website ↗
        </a>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3.5 px-3 py-2.5 text-paper/60 transition-colors hover:text-paper"
        >
          <ExitIcon /> Sign out
        </button>
      </div>
      <div className="relative flex items-center gap-3 px-7 pb-6 pt-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-xs font-semibold tracking-wider text-ink">
          {initials(admin)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm text-paper">
            {admin.name || admin.email}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-paper/50">
            <span
              className={cn(
                "size-1.5 rounded-full",
                online ? "bg-[#7fae86]" : "bg-[#e0a84a]",
              )}
            />
            {online ? "Online" : "Offline. Saved on this computer"}
          </span>
        </span>
      </div>
    </nav>
  );

  return (
    <AdminContext.Provider value={admin}>
      <ListSearchContext.Provider
        value={{ query: listQuery, setQuery: setListQuery }}
      >
        <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
          <aside className="sticky top-0 hidden h-dvh overflow-y-auto bg-ink text-paper lg:block">
            {sidebar}
          </aside>

          {/* Mobile top bar */}
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-ink px-4 text-paper lg:hidden">
            <Link href="/adchanges/dashboard">
              <Image
                src="/brand/logo-light.png"
                alt="Urban Makhzan"
                width={784}
                height={332}
                className="h-7 w-auto"
              />
            </Link>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="grid size-10 place-items-center"
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </header>
          {menuOpen && (
            <div className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-ink text-paper lg:hidden">
              {sidebar}
            </div>
          )}

          <div className="min-w-0">
            {/* Desktop top bar (editors have their own action bar instead) */}
            {!pathname.endsWith("/edit") && (
              <div className="sticky top-0 z-30 hidden h-16 grid-cols-[1fr_minmax(0,30rem)_1fr] items-center gap-6 bg-paper/90 px-6 backdrop-blur lg:grid xl:px-10">
                <span />
                {listPage ? (
                  <label className="flex h-10 w-full items-center gap-2.5 rounded-full border hairline bg-card px-4 text-sm focus-within:border-ink">
                    <SearchIcon size={16} className="shrink-0 text-faint" />
                    <input
                      value={listQuery}
                      onChange={(e) => setListQuery(e.target.value)}
                      placeholder={`Search ${tableLabel[listPage].many.toLowerCase()}…`}
                      className="search-input min-w-0 flex-1 bg-transparent outline-none placeholder:text-faint"
                      dir="auto"
                    />
                    {listQuery && (
                      <button
                        type="button"
                        onClick={() => setListQuery("")}
                        className="text-xs text-muted hover:text-ink"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                ) : (
                  <AdminSearch />
                )}
                <div className="flex items-center justify-end gap-3">
                  {/* Opens the public website: only published content, exactly as visitors see it. */}
                  <a
                    href="/en"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-dark !min-h-9 !py-1.5 text-[0.8125rem]"
                  >
                    View website ↗
                  </a>
                </div>
              </div>
            )}
            <main className="min-w-0">{children}</main>
          </div>
        </div>
      </ListSearchContext.Provider>
    </AdminContext.Provider>
  );
}

/** Search every record (all tables, drafts included) and jump to its editor. */
function AdminSearch() {
  const [items, setItems] = useState<ListItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const load = () => {
    if (items) return;
    listAll()
      .then(setItems)
      .catch(() => setItems([]));
  };

  useEffect(() => {
    const onDown = (e: MouseEvent) =>
      !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const n = normalize(query.trim());
  const results = n
    ? (items ?? [])
        .filter((i) =>
          normalize(
            `${i.title_en} ${i.title_ar} ${i.ref ?? ""} ${i.slug}`,
          ).includes(n),
        )
        .slice(0, 8)
    : [];

  return (
    <div ref={box} className="relative w-full">
      <label className="flex h-10 items-center gap-2.5 rounded-full border hairline bg-card px-4 text-sm focus-within:border-ink">
        <SearchIcon size={16} className="shrink-0 text-faint" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            load();
            setOpen(true);
          }}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          placeholder="Search sites, articles, publications, projects…"
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-faint"
        />
      </label>
      {open && n && (
        <div className="absolute inset-x-0 top-12 z-50 overflow-hidden rounded-md border hairline bg-card shadow-[0_18px_40px_-20px_rgb(17_17_17/0.35)]">
          {!items ? (
            <p className="px-4 py-3 text-sm text-muted">Loading…</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">
              Nothing matches “{query}”.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {results.map((i) => (
                <li key={`${i.table}:${i.id}`}>
                  <Link
                    href={editHref(i.table, i.id)}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-paper-2"
                  >
                    <span className="eyebrow w-24 shrink-0 !text-[0.625rem] text-faint">
                      {tableLabel[i.table].one}
                    </span>
                    <span className="min-w-0 flex-1 truncate" dir="auto">
                      {i.title_en || i.title_ar || "(untitled)"}
                    </span>
                    <StatusBadge status={i.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function GridIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z" />
    </svg>
  );
}

function ExitIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 4.5H6.5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14M10 12h10M16.5 8.5 20 12l-3.5 3.5" />
    </svg>
  );
}
