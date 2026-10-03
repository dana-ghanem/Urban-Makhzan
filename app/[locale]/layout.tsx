import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, Inter, Noto_Naskh_Arabic, Playfair_Display } from "next/font/google";
import "../globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import VisitTracker from "@/components/layout/VisitTracker";
import { dirOf, isLocale, locales } from "@/lib/i18n/config";
import { getDictionary, tr } from "@/lib/i18n";
import { getArticles, getProjects, getPublications, getSites } from "@/lib/content/repository";
import type { SearchItem } from "@/components/layout/SearchOverlay";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-naskh", weight: ["400", "500", "600"], display: "swap" });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--font-plex-ar", weight: ["400", "500", "600"], display: "swap" });

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    title: { default: t.meta.title, template: `%s · ${locale === "ar" ? "أوربان مخزن" : "Urban Makhzan"}` },
    description: t.meta.description,
    icons: { icon: "/brand/icon.png" },
    alternates: { languages: { en: "/en", ar: "/ar" } },
  };
}

export const viewport: Viewport = {
  themeColor: "#1e2124",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  // Small index for the global search overlay (titles in both languages).
  const [sites, articles, publications, projects] = await Promise.all([getSites(), getArticles(), getPublications(), getProjects()]);
  const searchIndex: SearchItem[] = [
    ...sites.map((s) => ({ kind: t.nav.map, title: tr(s.name, locale), alt: `${s.name.en} ${s.name.ar} ${s.um_id} ${s.locality.en} ${s.locality.ar}`, sub: tr(s.locality, locale), href: `/${locale}/sites/${s.slug}` })),
    ...articles.map((a) => ({ kind: t.nav.articles, title: tr(a.title, locale), alt: `${a.title.en} ${a.title.ar}`, sub: tr(a.author, locale), href: `/${locale}/articles/${a.slug}` })),
    ...publications.map((p) => ({ kind: t.nav.publications, title: tr(p.title, locale), alt: `${p.title.en} ${p.title.ar}`, sub: tr(p.authors, locale), href: `/${locale}/publications/${p.slug}` })),
    ...projects.map((p) => ({ kind: t.nav.projects, title: tr(p.title, locale), alt: `${p.title.en} ${p.title.ar}`, sub: tr(p.location_text, locale), href: `/${locale}/projects/${p.slug}` })),
  ];

  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${playfair.variable} ${inter.variable} ${naskh.variable} ${plexArabic.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:bg-paper focus:px-3 focus:py-2">
          {t.nav.skip}
        </a>
        <Header locale={locale} t={{ nav: t.nav, lang: t.lang, pillars: t.pillars, tagline: t.footer.tagline }} searchIndex={searchIndex} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={locale} />
        <VisitTracker />
      </body>
    </html>
  );
}
