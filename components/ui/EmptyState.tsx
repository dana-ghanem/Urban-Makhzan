import Link from "next/link";
import { cn } from "@/lib/utils";
import LineArt from "./LineArt";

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
    <div className={cn("relative overflow-hidden rounded-md border px-6 py-14 sm:px-12 sm:py-20", dark ? "border-paper/15" : "hairline bg-card", className)}>
      <LineArt className={cn("pointer-events-none absolute -bottom-4 end-4 h-[85%] w-auto", dark ? "text-paper/[0.07]" : "text-ink/[0.07]")} />
      <div className="relative">
        <span className="size-2 rounded-full bg-red inline-block" aria-hidden />
        <p className="display mt-5 max-w-xl text-[1.75rem] sm:text-[2.25rem]">{title}</p>
        <span className="accent-rule mt-5" />
        {text && <p className={cn("mt-5 max-w-lg text-[1rem] leading-relaxed", dark ? "text-paper/65" : "text-muted")}>{text}</p>}
        {link && (
          <Link href={link.href} className={cn("btn mt-7", dark ? "btn-ghost-light" : "btn-outline")}>
            {link.label}
          </Link>
        )}
      </div>
    </div>
  );
}
