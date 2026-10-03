import localFont from "next/font/local";

/**
 * Type system: one clean, modern sans-serif per language, served from this
 * project (lib/font-files), so pages never depend on Google Fonts being reachable.
 *  - Instrument Sans: English
 *  - Readex Pro: Arabic (its Latin file covers Latin text inside Arabic pages)
 */
const instrument = localFont({ src: "./font-files/instrument-sans-latin.woff2", weight: "400 700", variable: "--font-instrument", display: "swap" });
const readexArabic = localFont({ src: "./font-files/readex-pro-arabic.woff2", weight: "160 700", variable: "--font-readex-ar", display: "swap" });
const readexLatin = localFont({ src: "./font-files/readex-pro-latin.woff2", weight: "160 700", variable: "--font-readex-latin", display: "swap" });

export const fontVariables = `${instrument.variable} ${readexArabic.variable} ${readexLatin.variable}`;
