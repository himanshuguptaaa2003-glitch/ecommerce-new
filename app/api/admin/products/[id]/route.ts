import { bad, body, guard, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { cleanProduct, uniqueSlug } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/products/[id]">) {
  return guard(async () => {
    await requireAdmin();
    const { id } = await ctx.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return bad("Product not found.", 404);
    const result = cleanProduct(await body(req));
    if ("error" in result) return bad(result.error);
    const slug = result.value.name === existing.name ? existing.slug : await uniqueSlug(result.value.name, id);
    return ok(await prisma.product.update({ where: { id }, data: { ...result.value, slug } }));
  });
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/products/[id]">) {
  return guard(async () => {
    await requireAdmin();
    const { id } = await ctx.params;
    if (!(await prisma.product.findUnique({ where: { id } }))) return bad("Product not found.", 404);
    await prisma.product.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
