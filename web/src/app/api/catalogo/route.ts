import { listProducts } from "@/lib/catalog";

// Live price and availability for the public pages. The pages ship with the
// catalogue's prices in their static HTML and correct themselves from here.
export async function GET() {
  const products = await listProducts();
  return Response.json(
    { products: products.map((p) => ({ id: p.id, priceCents: p.priceCents, available: p.available })) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
