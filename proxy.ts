import { NextResponse, type NextRequest } from "next/server";

const locales = ["en", "ar"];

/** Redirect any path without a locale prefix to /en or /ar (from Accept-Language). */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;

  const prefersArabic = /^ar\b/i.test(request.headers.get("accept-language") ?? "");
  request.nextUrl.pathname = `/${prefersArabic ? "ar" : "en"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, the admin (/adchanges), API routes and any file with an extension.
  matcher: ["/((?!api|adchanges|_next|.*\\..*).*)"],
};
