import { isAdmin } from "@/lib/admin-auth";
import { readVoucher } from "@/lib/vouchers";

// Payment vouchers, for signed-in staff only.
export async function GET(_request: Request, ctx: RouteContext<"/admin/comprobantes/[file]">) {
  if (!(await isAdmin())) return new Response("No autorizado", { status: 401 });
  const { file } = await ctx.params;
  const voucher = await readVoucher(file);
  if (!voucher) return new Response("No encontrado", { status: 404 });
  return new Response(new Uint8Array(voucher.bytes), {
    headers: { "Content-Type": voucher.mime, "Cache-Control": "private, no-store" },
  });
}
