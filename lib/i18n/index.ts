import type { L10n, Locale } from "@/types/content";
import en, { type Dictionary } from "./en";
import ar from "./ar";

const dictionaries: Record<Locale, Dictionary> = { en, ar };

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];
export type { Dictionary };

/** Pick the right language from a bilingual field, falling back to the other language. */
export const tr = (value: L10n, locale: Locale) => value[locale] || value[locale === "en" ? "ar" : "en"] || "";

/** True when at least one language has text. */
export const has = (value: L10n | null | undefined) => Boolean(value && (value.en.trim() || value.ar.trim()));

const intlLocale = (locale: Locale) => (locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB");

export function formatDate(iso: string, locale: Locale, style: "long" | "month" = "long") {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    year: "numeric",
    month: style === "long" ? "long" : "short",
    ...(style === "long" ? { day: "numeric" } : {}),
  }).format(date);
}

export const formatNumber = (n: number, locale: Locale) => new Intl.NumberFormat(intlLocale(locale)).format(n);

/** Prefix a path with the locale, e.g. href("ar", "/map") -> "/ar/map" */
export const href = (locale: Locale, path = "") => `/${locale}${path === "/" ? "" : path}`;
