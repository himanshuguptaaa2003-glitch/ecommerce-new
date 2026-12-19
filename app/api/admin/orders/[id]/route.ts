import { OrderStatus } from "@prisma/client";
import { bad, body, guard, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/orders/[id]">) {
  return guard(async () => {
    await requireAdmin();
    const { id } = await ctx.params;
    const { status } = await body<{ status?: string }>(req);
    if (!status || !(status in OrderStatus)) return bad("Invalid status.");
    if (!(await prisma.order.findUnique({ where: { id } }))) return bad("Order not found.", 404);
    return ok(await prisma.order.update({ where: { id }, data: { status: status as OrderStatus } }));
  });
}
