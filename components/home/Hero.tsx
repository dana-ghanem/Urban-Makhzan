"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ArrowIcon } from "@/components/ui/Icons";
import { LEBANON_PATH, LEBANON_VIEWBOX } from "@/lib/map/outline";

export type HeroSlide = { src: string; place: string; href: string };

type Props = {
  slides: HeroSlide[];
  kicker: string;
  title: string;
  text: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
};

/**
 * Full-bleed hero. With published photographs it crossfades slowly between
 * documented places; without any, it shows a line drawing of Lebanon.
 */
export default function Hero({ slides, kicker, title, text, primary, secondary }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const hasPhotos = slides.length > 0;

  useEffect(() => {
    if (slides.length < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  const current = slides[index];

  return (
    <section
      className="relative isolate flex min-h-[max(540px,calc(100svh-var(--header-h)))] items-end overflow-hidden bg-ink text-paper lg:min-h-[min(820px,calc(100svh-var(--header-h)))]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {hasPhotos ? (
        <>
          {slides.map((s, i) => (
            <Image
              key={s.src}
              src={s.src}
              alt=""
              fill
              sizes="100vw"
              preload={i === 0}
              quality={80}
              className={cn("-z-20 object-cover transition-opacity duration-[1600ms] ease-out", i === index ? "opacity-100" : "opacity-0")}
            />
          ))}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/45 to-ink/20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/55 to-transparent rtl:bg-gradient-to-l" />
        </>
      ) : (
        <svg
          viewBox={LEBANON_VIEWBOX}
          className="absolute -z-10 h-[118%] max-h-[1000px] opacity-90 max-lg:-end-[30%] max-lg:top-[-6%] max-lg:opacity-40 lg:end-[6%] lg:top-[-9%]"
          aria-hidden
        >
          <path d={LEBANON_PATH} fill="none" stroke="#c6b791" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <path d={LEBANON_PATH} fill="#f3f0e9" fillOpacity="0.035" stroke="none" />
        </svg>
      )}

      <div className="container-um pb-10 pt-24 sm:pb-14 lg:pb-16">
        <p className="eyebrow fade-up text-paper/75">{kicker}</p>
        <h1 className="display fade-up mt-5 max-w-[15ch] text-[2.6rem] sm:text-6xl lg:text-[5.25rem]" style={{ animationDelay: "80ms" }}>
          {title}
        </h1>
        <p className="fade-up mt-6 max-w-xl text-base leading-relaxed text-paper/85 sm:text-lg" style={{ animationDelay: "160ms" }}>
          {text}
        </p>
        <div className="fade-up mt-8 flex flex-col gap-3 xs:flex-row" style={{ animationDelay: "240ms" }}>
          <Link href={primary.href} className="btn btn-light group justify-center">
            {primary.label} <ArrowIcon size={16} className="arrow" />
          </Link>
          <Link href={secondary.href} className="btn btn-ghost-light justify-center">
            {secondary.label}
          </Link>
        </div>

        {current && (
          <div className="mt-12 flex items-end justify-between gap-6 border-t border-paper/20 pt-4 sm:mt-16">
            <Link href={current.href} className="group min-w-0 truncate text-sm text-paper/80 hover:text-paper">
              <span className="link-underline">{current.place}</span>
            </Link>
            {slides.length > 1 && (
              <div className="flex shrink-0 items-center gap-4">
                <span className="font-mono text-xs tracking-widest text-paper/70" dir="ltr">
                  {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                </span>
                <div className="flex gap-1.5">
                  {slides.map((s, i) => (
                    <button key={s.src} onClick={() => setIndex(i)} className="group grid h-8 w-7 place-items-center" aria-label={`${i + 1} / ${slides.length}`} aria-current={i === index}>
                      <span className={cn("h-0.5 w-full transition-colors", i === index ? "bg-paper" : "bg-paper/35 group-hover:bg-paper/70")} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
