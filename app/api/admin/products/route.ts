import { bad, body, guard, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { cleanProduct, uniqueSlug } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  return guard(async () => {
    await requireAdmin();
    const result = cleanProduct(await body(req));
    if ("error" in result) return bad(result.error);
    if (!(await prisma.category.findUnique({ where: { id: result.value.categoryId } }))) return bad("Unknown category.");
    const product = await prisma.product.create({ data: { ...result.value, slug: await uniqueSlug(result.value.name) } });
    return ok(product, 201);
  });
}
