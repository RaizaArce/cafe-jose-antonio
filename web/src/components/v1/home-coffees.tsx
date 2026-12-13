import Image from "next/image";
import Link from "next/link";
import { listPublicCatalog } from "@/lib/catalog";
import { isCutout } from "./product-card";

// Coffee tiles of the home page: the first three published coffees, with the
// name, photo and order set in the panel (any product when there is no coffee).

const tones = ["#2a2420", "#7c2117", "#8a6420"];
const toneOf: Record<string, string> = { clasico: tones[0], gourmet: tones[1], premium: tones[2] };
const grid = "mt-10 grid gap-4 sm:grid-cols-3 lg:gap-6";
// With one or two products the tiles keep their size, centred.
const fewer: Record<number, string> = { 1: "mt-10 mx-auto grid max-w-[24rem] gap-4", 2: "mt-10 mx-auto grid max-w-[50rem] gap-4 sm:grid-cols-2 lg:gap-6" };

/** "Café de especialidad Clásico orgánico" → "Clásico"; other names stay whole. */
const shortName = (name: string) => name.match(/^Café de especialidad (.+?)(?: orgánico)?$/i)?.[1] ?? name;

export async function HomeCoffees() {
  const all = await listPublicCatalog();
  const onlyCoffee = all.filter((p) => p.category === "cafe");
  const coffees = (onlyCoffee.length ? onlyCoffee : all).slice(0, 3);
  if (!coffees.length) return null;
  return (
    <ul className={fewer[coffees.length] ?? grid}>
      {coffees.map((p, i) => {
        const short = shortName(p.name);
        const sizes = p.presentations.map((s) => s.label).join(" · ");
        const photo = !!p.image && !isCutout(p.image);
        return (
          <li key={p.id} className="min-w-0">
            <Link
              href={`/tienda/${p.id}`}
              style={{ backgroundColor: toneOf[p.id] ?? tones[i] }}
              className="group relative isolate flex aspect-[4/5] flex-col overflow-hidden rounded-[1.25rem] text-white no-underline shadow-[0_18px_36px_-22px_rgb(46_26_13/0.6)] max-sm:aspect-[5/4]"
            >
              {photo && <Image src={p.image!} alt={p.name} fill sizes="(min-width: 1024px) 24rem, (min-width: 640px) 33vw, 100vw" className="-z-20 object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
              <span aria-hidden className={`absolute inset-0 -z-10 ${photo ? "bg-[linear-gradient(180deg,transparent_45%,rgb(0_0_0/0.75)_100%)]" : "bg-[radial-gradient(60%_50%_at_50%_42%,rgb(255_255_255/0.22)_0%,transparent_70%),linear-gradient(180deg,transparent_55%,rgb(0_0_0/0.35)_100%)]"}`} />
              <span className="relative flex-1">
                {!photo && (
                  <Image
                    src={p.image ?? "/img/logo-abuelo.svg"}
                    alt={p.image ? p.name : ""}
                    fill
                    unoptimized={!p.image}
                    sizes="(min-width: 1024px) 22rem, (min-width: 640px) 30vw, 60vw"
                    className={p.image ? "object-contain px-[18%] pb-[2%] pt-[10%] drop-shadow-[0_18px_22px_rgb(0_0_0/0.45)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]" : "object-contain p-[22%] opacity-25 grayscale"}
                  />
                )}
              </span>
              <span className="flex items-end justify-between gap-3 px-5 pb-5">
                <span className="min-w-0">
                  <span className="block font-serif text-[1.375rem] font-bold leading-tight [overflow-wrap:anywhere]">{short}</span>
                  <span className="block text-[0.875rem] text-white/80">{[short !== p.name && "Café de especialidad", sizes].filter(Boolean).join(" · ")}</span>
                </span>
                <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-dorado group-hover:text-cafe">→</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Same boxes while the catalogue loads, so the page does not jump. */
export function HomeCoffeesLoading() {
  return (
    <ul aria-hidden className={grid}>
      {tones.map((t) => (
        <li key={t} style={{ backgroundColor: t }} className="aspect-[4/5] rounded-[1.25rem] opacity-60 max-sm:aspect-[5/4]" />
      ))}
    </ul>
  );
}
