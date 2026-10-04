import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./Icons";

/** Section opener: a spaced label, a serif title with a short red rule, and an optional link. */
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
    <div className={cn("flex flex-wrap items-end justify-between gap-x-8 gap-y-5", className)}>
      <div className="max-w-2xl">
        {index && <p className={cn("eyebrow mb-4", dark ? "text-paper/50" : "text-muted")}>{index}</p>}
        <h2 className="display text-[2.125rem] sm:text-[3rem]">{title}</h2>
        <span className="accent-rule mt-5" />
        {text && <p className={cn("mt-5 max-w-xl text-[1rem] leading-relaxed", dark ? "text-paper/65" : "text-muted")}>{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className={cn("group eyebrow inline-flex shrink-0 items-center gap-3", dark ? "text-paper" : "text-ink")}>
          <span className="link-underline">{link.label}</span>
          <span className="arrow-circle">
            <ArrowIcon size={14} className="arrow" />
          </span>
        </Link>
      )}
    </div>
  );
}
