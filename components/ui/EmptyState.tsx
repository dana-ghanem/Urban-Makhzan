import Link from "next/link";
import { cn } from "@/lib/utils";

/** Shown wherever the archive has no published records yet. */
export default function EmptyState({
  title,
  text,
  link,
  className,
  dark,
}: {
  title: string;
  text?: string;
  link?: { href: string; label: string };
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("rounded-2xl border px-6 py-14 sm:px-12 sm:py-20", dark ? "border-paper/15" : "hairline bg-paper-2/60", className)}>
      <p className="display max-w-xl text-[1.75rem] sm:text-[2.25rem]">{title}</p>
      {text && <p className={cn("mt-3 max-w-lg text-[1rem] leading-relaxed", dark ? "text-paper/65" : "text-muted")}>{text}</p>}
      {link && (
        <Link href={link.href} className={cn("btn mt-6", dark ? "btn-ghost-light" : "btn-outline")}>
          {link.label}
        </Link>
      )}
    </div>
  );
}
