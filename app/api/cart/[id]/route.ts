import { bad, body, guard, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Never trust an id from the browser: always load the row and check its owner.
async function ownItem(id: string, userId: string) {
  const item = await prisma.cartItem.findUnique({ where: { id }, include: { product: true } });
  return item && item.userId === userId ? item : null;
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/cart/[id]">) {
  return guard(async () => {
    const user = await requireUser();
    const { id } = await ctx.params;
    const item = await ownItem(id, user.id);
    if (!item) return bad("Item not found.", 404);
    const qty = Math.floor(Number((await body<{ qty?: number }>(req)).qty));
    if (!Number.isFinite(qty)) return bad("Invalid quantity.");
    if (qty < 1) {
      await prisma.cartItem.delete({ where: { id } });
      return ok({ deleted: true });
    }
    if (qty > item.product.stock) return bad(`Only ${item.product.stock} in stock.`);
    return ok(await prisma.cartItem.update({ where: { id }, data: { qty } }));
  });
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/cart/[id]">) {
  return guard(async () => {
    const user = await requireUser();
    const { id } = await ctx.params;
    if (!(await ownItem(id, user.id))) return bad("Item not found.", 404);
    await prisma.cartItem.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
