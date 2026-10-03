import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./Icons";

/** Section opener: a thin line, the title, and an optional link. */
export default function SectionHeader({
  index,
  title,
  text,
  link,
  className,
  dark,
}: {
  index?: string;
  title: string;
  text?: string;
  link?: { href: string; label: string };
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-t pt-6", dark ? "border-paper/20" : "hairline", className)}>
      <div className="max-w-2xl">
        {index && <p className={cn("mb-3 text-sm", dark ? "text-paper/50" : "text-muted")}>{index}</p>}
        <h2 className="display text-[2rem] sm:text-[2.75rem]">{title}</h2>
        {text && <p className={cn("mt-3 max-w-xl text-[1rem] leading-relaxed", dark ? "text-paper/65" : "text-muted")}>{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className={cn("group inline-flex shrink-0 items-center gap-2 text-[0.9375rem]", dark ? "text-paper" : "text-ink")}>
          <span className="link-underline">{link.label}</span>
          <ArrowIcon size={16} className="arrow" />
        </Link>
      )}
    </div>
  );
}
