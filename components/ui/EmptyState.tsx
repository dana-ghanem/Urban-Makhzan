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
    <div className={cn("hatch flex flex-col items-start gap-3 border px-6 py-10 sm:px-10 sm:py-14", dark ? "border-paper/15" : "border-line bg-paper", className)}>
      <p className="display text-2xl sm:text-3xl">{title}</p>
      {text && <p className={cn("max-w-lg text-[0.9375rem] leading-relaxed", dark ? "text-paper/70" : "text-muted")}>{text}</p>}
      {link && (
        <Link href={link.href} className={cn("eyebrow link-underline mt-2", dark ? "text-paper" : "text-ink")}>
          {link.label}
        </Link>
      )}
    </div>
  );
}
