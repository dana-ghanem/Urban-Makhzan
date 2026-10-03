import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-um flex min-h-[60vh] flex-col items-start justify-center gap-5 py-20">
      <p className="font-mono text-sm tracking-widest text-faint">404</p>
      <h1 className="display text-5xl sm:text-6xl">
        Page not found
        <span className="mt-3 block font-[family-name:var(--font-readex)] text-4xl text-muted" lang="ar" dir="rtl">
          الصفحة غير موجودة
        </span>
      </h1>
      <Link href="/" className="btn btn-dark mt-4">
        Urban Makhzan
      </Link>
    </div>
  );
}
