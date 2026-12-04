import Link from "next/link";
import { V1Footer } from "./footer";
import { V1Header } from "./header";

// Frame shared by every section page: header, text masthead and footer.
// `image`/`imageAlt` are kept for compatibility but no longer drawn as a
// darkened banner; pass `aside` for an optional side photo.
export function PageShell({
  title,
  subtitle,
  eyebrow,
  crumbs,
  aside,
  children,
}: {
  aside?: React.ReactNode;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  crumbs?: { href: string; label: string }[];
  image?: string;
  imageAlt?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="v1 min-h-dvh">
      <V1Header />
      <main>
        <section className="border-b border-kraft">
          <div className={`v1-wrap grid items-end gap-10 pb-12 pt-12 sm:pb-16 sm:pt-16 ${aside ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : ""}`}>
            <div className="min-w-0">
              {crumbs && (
                <nav aria-label="Ruta" className="mb-6 text-[0.875rem] text-cafe-3">
                  <Link href="/" className="inline-block py-1 text-cafe-3 no-underline hover:underline">Inicio</Link>
                  {crumbs.map((c) => (
                    <span key={c.href}> <span aria-hidden>/</span> <Link href={c.href} className="inline-block py-1 text-cafe-3 no-underline hover:underline">{c.label}</Link></span>
                  ))}
                </nav>
              )}
              {eyebrow && <p className="v1-eyebrow mb-4">{eyebrow}</p>}
              <h1 className="v1-h1 max-w-[18ch]">{title}</h1>
              {subtitle && <p className="v1-lead mt-5 max-w-[44ch]">{subtitle}</p>}
            </div>
            {aside}
          </div>
        </section>
        {children}
      </main>
      <V1Footer />
    </div>
  );
}
