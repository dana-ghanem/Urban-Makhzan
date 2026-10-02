import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "./Icons";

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
    <div className={cn("flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-end sm:justify-between", dark ? "border-paper/20" : "border-ink", className)}>
      <div className="max-w-2xl">
        {index && <span className={cn("eyebrow", dark ? "text-paper/50" : "text-faint")}>{index}</span>}
        <h2 className="display mt-2 text-[1.75rem] sm:text-4xl">{title}</h2>
        {text && <p className={cn("mt-3 text-[0.9375rem] leading-relaxed", dark ? "text-paper/70" : "text-muted")}>{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className={cn("eyebrow group inline-flex shrink-0 items-center gap-2", dark ? "text-paper" : "text-ink")}>
          <span className="link-underline">{link.label}</span>
          <ArrowIcon size={16} className="arrow" />
        </Link>
      )}
    </div>
  );
}
