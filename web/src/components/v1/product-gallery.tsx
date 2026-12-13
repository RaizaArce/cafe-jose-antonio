"use client";

import Image from "next/image";
import { useState } from "react";

/** Background-removed product photos (transparent WebP) are shown whole. */
const isCutout = (src: string) => src.startsWith("/img/recorte/");

// Photos of the product page: the main one large; the rest as thumbnails.
export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const current = images.find((src) => src === picked) ?? images[0];
  return (
    <div className="min-w-0">
      <div className={`v1-card relative aspect-[4/5] overflow-hidden ${!current || !isCutout(current) ? "bg-crema-2" : "bg-[#fbf7f1]"}`}>
        {current ? (
          <Image
            src={current}
            alt={name}
            fill
            priority
            sizes="(min-width: 1024px) 44rem, 100vw"
            className={isCutout(current) ? "object-contain p-[10%] drop-shadow-[0_18px_20px_rgb(46_26_13/0.22)]" : "v1-grade object-cover"}
          />
        ) : (
          <Image src="/img/logo-abuelo.svg" alt="" fill unoptimized className="object-contain p-[25%] opacity-15 grayscale" />
        )}
      </div>
      {images.length > 1 && (
        <ul aria-label="Más fotos" className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setPicked(src)}
                aria-label={`Ver foto ${i + 1} de ${images.length}`}
                aria-pressed={src === current}
                className={`relative block aspect-square w-full cursor-pointer overflow-hidden rounded-xl border-2 bg-crema-2 ${src === current ? "border-dorado" : "border-transparent hover:border-kraft"}`}
              >
                <Image src={src} alt="" fill sizes="7rem" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
