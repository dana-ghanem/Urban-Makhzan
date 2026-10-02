"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import type { AdminRow } from "@/types/database.types";
import { currentAdmin } from "@/lib/admin/api";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useOnline } from "@/lib/admin/useRecordEditor";
import { cn } from "@/lib/utils";
import { ArticleIcon, BookIcon, CloseIcon, MapIcon, MenuIcon, ProjectIcon } from "@/components/ui/Icons";
import SetupNotice from "./SetupNotice";

const AdminContext = createContext<AdminRow | null>(null);

/** The signed-in admin (name, email, role). */
export const useAdmin = () => useContext(AdminContext);

const nav = [
  { href: "/adchanges/dashboard", label: "Dashboard", icon: GridIcon },
  { href: "/adchanges/sites", label: "Sites", icon: MapIcon },
  { href: "/adchanges/articles", label: "Articles", icon: ArticleIcon },
  { href: "/adchanges/publications", label: "Publications", icon: BookIcon },
  { href: "/adchanges/projects", label: "Projects", icon: ProjectIcon },
];

/** Authenticated frame for every admin page: checks the session and the admins table. */
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminRow | null>(null);
  const [state, setState] = useState<"checking" | "ready" | "unconfigured">(isSupabaseConfigured ? "checking" : "unconfigured");
  const [menuOpen, setMenuOpen] = useState(false);
  const online = useOnline();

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
    return <div className="grid min-h-dvh place-items-center text-sm text-muted">Checking your session…</div>;
  }

  const signOut = async () => {
    localStorage.removeItem("um:admin");
    await getBrowserClient()?.auth.signOut();
    router.replace("/adchanges/login");
  };

  const sidebar = (
    <nav className="flex h-full flex-col">
      <Link href="/adchanges/dashboard" className="px-5 py-5">
        <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-9 w-auto" />
      </Link>
      <ul className="flex-1 space-y-0.5 px-3 py-2">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn("flex items-center gap-3 px-3 py-2.5 text-sm transition-colors", active ? "bg-paper/10 text-paper" : "text-paper/65 hover:bg-paper/5 hover:text-paper")}
              >
                <Icon size={18} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-paper/10 px-5 py-4 text-sm">
        <p className="truncate text-paper">{admin.name || admin.email}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-paper/50">
          <span className={cn("size-1.5 rounded-full", online ? "bg-[#7fae86]" : "bg-[#e0a84a]")} />
          {online ? "Online" : "Offline — work is saved on this computer"}
        </p>
        <div className="mt-3 flex gap-4 text-xs">
          <a href="/en" target="_blank" rel="noreferrer" className="text-paper/70 hover:text-paper">
            View website ↗
          </a>
          <button onClick={signOut} className="text-paper/70 hover:text-paper">
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <AdminContext.Provider value={admin}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="sticky top-0 hidden h-dvh bg-ink text-paper lg:block">{sidebar}</aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-ink px-4 text-paper lg:hidden">
          <Link href="/adchanges/dashboard">
            <Image src="/brand/logo-light.png" alt="Urban Makhzan" width={784} height={332} className="h-7 w-auto" />
          </Link>
          <button onClick={() => setMenuOpen((o) => !o)} className="grid size-10 place-items-center" aria-label="Menu" aria-expanded={menuOpen}>
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </header>
        {menuOpen && <div className="fixed inset-x-0 bottom-0 top-14 z-40 bg-ink text-paper lg:hidden">{sidebar}</div>}

        <main className="min-w-0">{children}</main>
      </div>
    </AdminContext.Provider>
  );
}

function GridIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <rect x="4" y="4" width="6.5" height="6.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" />
    </svg>
  );
}
