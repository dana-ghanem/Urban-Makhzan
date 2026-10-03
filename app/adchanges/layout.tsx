import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import ServiceWorker from "@/components/admin/ServiceWorker";


export const metadata: Metadata = {
  title: { default: "Admin · Urban Makhzan", template: "%s · Urban Makhzan admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: "#1e2124", width: "device-width", initialScale: 1 };

/** The admin is its own root layout: English interface, bilingual content fields. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontVariables}>
      <body className="min-h-dvh bg-paper-2 text-ink">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
