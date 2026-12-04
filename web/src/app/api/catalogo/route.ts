import { listProducts, listPublicCatalog } from "@/lib/catalog";

// Live price and availability for the public pages. The pages ship with the
// catalogue's prices in their static HTML and correct themselves from here.
export async function GET() {
  const products = (await listProducts()).filter((p) => p.published);
  return Response.json(
    {
      // Legacy shape, still read by the prototype pages until phase 3.
      products: products.map((p) => ({ id: p.id, priceCents: p.priceCents, available: p.available })),
      catalog: await listPublicCatalog(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
