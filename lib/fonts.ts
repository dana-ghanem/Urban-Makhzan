import { IBM_Plex_Sans_Arabic, Instrument_Sans, Readex_Pro } from "next/font/google";

/**
 * Type system: one clean, modern sans-serif per language.
 *  - Instrument Sans: English, headlines and text
 *  - Readex Pro: Arabic, headlines and text
 *  - IBM Plex Sans Arabic: Arabic fallback in the admin's form fields
 */
export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap" });
export const readex = Readex_Pro({ subsets: ["arabic", "latin"], variable: "--font-readex", display: "swap" });
export const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--font-plex-ar", weight: ["400", "500", "600"], display: "swap" });

export const fontVariables = `${instrument.variable} ${readex.variable} ${plexArabic.variable}`;
