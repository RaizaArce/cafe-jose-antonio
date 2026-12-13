import Image from "next/image";
import Link from "next/link";
import { V1Footer } from "./footer";
import { V1Header } from "./header";

// Frame shared by every section page, as in the engineer's mock-up: a
// full-width photo banner with a large title on the left (shaded only on
// that side), then the content. Without `image` it falls back to a dark
// brand-brown banner. `highlight` paints one word of the title in mustard.
export function PageShell({
  title,
  highlight,
  subtitle,
  eyebrow,
  crumbs,
  aside,
  image,
  imageAlt = "",
  imagePosition = "50% 50%",
  compactFooter,
  children,
}: {
  aside?: React.ReactNode;
  title: string;
  highlight?: string;
  subtitle?: string;
  eyebrow?: string;
  crumbs?: { href: string; label: string }[];
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  compactFooter?: boolean;
  children: React.ReactNode;
}) {
  const parts = highlight && title.includes(highlight) ? title.split(highlight) : null;
  return (
    <div className="v1 min-h-dvh">
      <V1Header />
      <main>
        <section className="relative isolate overflow-hidden bg-marca text-white">
          {image && (
            <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="-z-20 object-cover" style={{ objectPosition: imagePosition }} />
          )}
          <div aria-hidden className={`absolute inset-0 -z-10 ${image ? "v1-banner-shade" : ""}`} />
          <div className={`v1-wrap grid items-center gap-8 py-12 sm:py-16 lg:min-h-[20rem] lg:py-20 ${aside ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : ""}`}>
            <div className="min-w-0">
              {crumbs && (
                <nav aria-label="Ruta" className="mb-5 text-[0.875rem] text-white/80">
                  <Link href="/" className="inline-block py-1 text-white/85 no-underline hover:underline">Inicio</Link>
                  {crumbs.map((c) => (
                    <span key={c.href}> <span aria-hidden>/</span> <Link href={c.href} className="inline-block py-1 text-white/85 no-underline hover:underline">{c.label}</Link></span>
                  ))}
                </nav>
              )}
              {eyebrow && <p className="v1-eyebrow mb-3 text-dorado!">{eyebrow}</p>}
              <h1 className="v1-h1 max-w-[16ch] text-balance [text-shadow:0_2px_16px_rgb(0_0_0/0.35)]">
                {parts ? (
                  <>
                    {parts[0]}
                    <span className="text-dorado">{highlight}</span>
                    {parts.slice(1).join(highlight)}
                  </>
                ) : (
                  title
                )}
              </h1>
              {subtitle && <p className="mt-4 max-w-[36ch] text-[1.125rem] font-medium leading-snug text-white/90 sm:text-[1.25rem]">{subtitle}</p>}
            </div>
            {aside}
          </div>
        </section>
        {children}
      </main>
      <V1Footer compact={compactFooter} />
    </div>
  );
}
