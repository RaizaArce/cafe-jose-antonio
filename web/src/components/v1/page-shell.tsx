import Image from "next/image";
import { V1Footer } from "./footer";
import { V1Header } from "./header";

// Frame shared by every section page: notice, header, banner and footer.
export function PageShell({
  title,
  subtitle,
  image,
  imageAlt,
  aside,
  children,
}: {
  aside?: React.ReactNode;
  title: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="v1 min-h-dvh">
      <p className="bg-cafe px-4 py-1 text-center text-xs text-crema/75">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />
      <main>
        <section className="relative isolate overflow-hidden bg-cafe">
          {image && (
            <Image src={image} alt={imageAlt ?? ""} fill priority sizes="100vw" className="v1-grade -z-10 object-cover object-[60%_45%]" />
          )}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(28_14_6/0.78)_0%,rgb(28_14_6/0.45)_55%,rgb(28_14_6/0.05)_100%)] max-sm:bg-none max-sm:bg-[rgb(28_14_6/0.62)]" />
          <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-8 px-4 py-12 sm:px-8 sm:py-16">
            <div>
              <h1 className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-bold leading-tight tracking-tight text-crema [text-shadow:0_2px_12px_rgb(0_0_0/0.35)]">{title}</h1>
              {subtitle && <p className="mt-2 max-w-[44ch] text-[1.15rem] leading-relaxed text-crema [text-shadow:0_1px_8px_rgb(0_0_0/0.4)]">{subtitle}</p>}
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
