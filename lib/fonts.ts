import localFont from "next/font/local";

/**
 * Type system, served from this project (lib/font-files) so pages never
 * depend on Google Fonts being reachable.
 *  - Playfair Display: headlines and italic quotes
 *  - Jost: labels, navigation and text
 *  - Noto Naskh Arabic: Arabic headlines
 *  - Readex Pro: Arabic text (its Latin file covers Latin words in Arabic pages)
 */
const playfair = localFont({
  src: [
    { path: "./font-files/playfair-latin.woff2", weight: "400 900", style: "normal" },
    { path: "./font-files/playfair-latin-italic.woff2", weight: "400 900", style: "italic" },
  ],
  variable: "--font-playfair",
  display: "swap",
});
const jost = localFont({ src: "./font-files/jost-latin.woff2", weight: "300 700", variable: "--font-jost", display: "swap" });
const naskh = localFont({ src: "./font-files/naskh-arabic.woff2", weight: "400 700", variable: "--font-naskh", display: "swap" });
const readexArabic = localFont({ src: "./font-files/readex-pro-arabic.woff2", weight: "160 700", variable: "--font-readex-ar", display: "swap" });
const readexLatin = localFont({ src: "./font-files/readex-pro-latin.woff2", weight: "160 700", variable: "--font-readex-latin", display: "swap" });

export const fontVariables = `${playfair.variable} ${jost.variable} ${naskh.variable} ${readexArabic.variable} ${readexLatin.variable}`;
