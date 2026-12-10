// What a product still needs before it looks complete in the shop.
// Used on the product page (checklist) and on Inicio (unfinished products).

export type CheckItem = { label: string; done: boolean; href: string };

export function productChecklist(
  p: { description: string | null; image: string | null; published: boolean },
  sizes: { priceCents: number | null }[],
  photoCount: number,
): CheckItem[] {
  return [
    { label: "Descripción", done: !!p.description?.trim(), href: "#datos" },
    { label: "Al menos una foto", done: photoCount > 0 || !!p.image, href: "#fotos" },
    { label: "Un tamaño con precio", done: sizes.some((s) => s.priceCents !== null), href: "#presentaciones" },
    { label: "Publicado (se ve en la tienda)", done: p.published, href: "#datos" },
  ];
}
