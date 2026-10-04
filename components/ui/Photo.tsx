import Image from "next/image";
import type { Locale, Media } from "@/types/content";
import { tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  media: Media | null | undefined;
  locale: Locale;
  sizes: string;
  className?: string;
  imgClassName?: string;
  preload?: boolean;
  /** Show caption and credit below the image */
  caption?: boolean;
  /** Fixed aspect box; omit when the parent sets the size */
  aspect?: string;
  /** Alt text when the media has no caption */
  alt?: string;
};

/**
 * Renders an uploaded media record. The same file serves both language
 * versions; only the caption changes with the locale. Records without a photo
 * get a neutral hatched placeholder instead of a stand-in image.
 */
export default function Photo({ media, locale, sizes, className, imgClassName, preload, caption, aspect, alt }: Props) {
  if (!media) {
    return <div className={cn("hatch bg-paper-2", aspect, className)} aria-hidden />;
  }
  const text = tr(media.caption, locale);

  const img = (
    <div className={cn("relative overflow-hidden bg-paper-3", aspect, !caption && className)}>
      <Image src={media.url} alt={text || alt || ""} fill sizes={sizes} preload={preload} quality={70} unoptimized className={cn("object-cover", imgClassName)} />
    </div>
  );
  if (!caption || (!text && !media.credit)) return caption ? <div className={className}>{img}</div> : img;

  return (
    <figure className={className}>
      {img}
      <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[0.8125rem] text-muted">
        {text && <span>{text}</span>}
        {media.credit && <span className="text-xs text-faint">© {media.credit}</span>}
      </figcaption>
    </figure>
  );
}
