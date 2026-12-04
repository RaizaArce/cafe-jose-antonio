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
      <p className="bg-cafe px-4 py-1.5 text-center text-[0.85rem] text-crema/85">
        Prototipo para revisión · precios referenciales por confirmar
      </p>
      <V1Header />
      <main>
        <section className="relative isolate overflow-hidden bg-cafe">
          {image && (
            <Image src={image} alt={imageAlt ?? ""} fill priority sizes="100vw" className="v1-grade -z-10 object-cover object-[60%_45%]" />
          )}
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(28_14_6/0.92)_0%,rgb(28_14_6/0.7)_55%,rgb(28_14_6/0.35)_100%)]" />
          <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-8 px-4 py-12 sm:px-8 sm:py-16">
            <div>
              <h1 className="text-[2.3rem] font-extrabold leading-tight text-crema sm:text-[3rem]">{title}</h1>
              {subtitle && <p className="mt-2 max-w-[44ch] text-[1.15rem] text-crema/85">{subtitle}</p>}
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
