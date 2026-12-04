import { gateway } from "@/lib/payments/gateway";
import { features } from "@/lib/features";
import { applyGatewayEvent } from "@/lib/orders";

// The payment gateway calls this when a card payment is approved or rejected.
// It is the only path that marks a card payment as paid.
export async function POST(request: Request) {
  if (!features.shop) return Response.json({ error: "no disponible" }, { status: 404 });
  const raw = await request.text();
  const event = gateway.parseWebhook(raw, request.headers.get("x-signature"));
  if (!event) return Response.json({ error: "firma inválida" }, { status: 401 });
  const applied = await applyGatewayEvent(event);
  return Response.json({ received: true, applied });
}
