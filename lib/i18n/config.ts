import type { Locale } from "@/types/content";

export const locales: Locale[] = ["en", "ar"];
export const defaultLocale: Locale = "en";

export const isLocale = (value: string): value is Locale => (locales as string[]).includes(value);

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");
