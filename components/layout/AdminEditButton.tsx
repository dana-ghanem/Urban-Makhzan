"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { ContentTable } from "@/types/content";

/** True in a browser where an admin has signed in (set by the admin's login check). */
function useIsAdmin() {
  return useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return Boolean(localStorage.getItem("um:admin"));
      } catch {
        return false;
      }
    },
    () => false,
  );
}

/**
 * Floating "Edit" button on a public page, shown only to signed-in admins.
 * Opens the record in the admin editor.
 */
export default function AdminEditButton({ table, id }: { table: ContentTable; id: string }) {
  const isAdmin = useIsAdmin();
  if (!isAdmin) return null;
  return (
    <Link
      href={`/adchanges/${table}/edit?id=${id}`}
      className="btn btn-dark fixed bottom-5 end-5 z-40 shadow-[0_12px_30px_-10px_rgb(17_17_17/0.6)] hover:!bg-red"
      dir="ltr"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />
      </svg>
      Edit
    </Link>
  );
}
