import { canVerify, currentStaff } from "@/lib/admin-auth";
import { readVoucher } from "@/lib/vouchers";

// Payment vouchers, for staff who may verify payments.
export async function GET(_request: Request, ctx: RouteContext<"/admin/comprobantes/[file]">) {
  const me = await currentStaff();
  if (!me || !canVerify(me)) return new Response("No autorizado", { status: 401 });
  const { file } = await ctx.params;
  const voucher = await readVoucher(file);
  if (!voucher) return new Response("No encontrado", { status: 404 });
  return new Response(new Uint8Array(voucher.bytes), {
    headers: { "Content-Type": voucher.mime, "Cache-Control": "private, no-store" },
  });
}
