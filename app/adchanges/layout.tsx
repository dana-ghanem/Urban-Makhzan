import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, Noto_Naskh_Arabic, Playfair_Display } from "next/font/google";
import "../globals.css";
import ServiceWorker from "@/components/admin/ServiceWorker";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-naskh", weight: ["400", "500", "600"], display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--font-plex-ar", weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Admin — Urban Makhzan", template: "%s — Urban Makhzan admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: "#1e2124", width: "device-width", initialScale: 1 };

/** The admin is its own root layout: English interface, bilingual content fields. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${playfair.variable} ${inter.variable} ${naskh.variable} ${plexArabic.variable}`}>
      <body className="min-h-dvh bg-paper-2 text-ink">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
