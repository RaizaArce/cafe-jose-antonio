import { getShop } from "@/lib/shop";

// Every WhatsApp button of the site points here (src/lib/whatsapp.ts). It
// forwards to the number set in the panel, so changing it needs no new build
// and also works in pages a visitor already had open.
export async function GET(request: Request) {
  const text = new URL(request.url).searchParams.get("text");
  const { whatsapp } = await getShop();
  return new Response(null, {
    status: 307,
    headers: {
      Location: `https://wa.me/${whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
