import { bad, body, guard, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return guard(async () => {
    const user = await requireUser();
    return ok(await prisma.wishlistItem.findMany({ where: { userId: user.id }, include: { product: true } }));
  });
}

// Toggle: remove if present, add if not.
export async function POST(req: Request) {
  return guard(async () => {
    const user = await requireUser();
    const { productId } = await body<{ productId?: string }>(req);
    if (!productId || !(await prisma.product.findUnique({ where: { id: productId } }))) return bad("Product not found.", 404);
    const key = { userId_productId: { userId: user.id, productId } };
    const existing = await prisma.wishlistItem.findUnique({ where: key });
    if (existing) {
      await prisma.wishlistItem.delete({ where: key });
      return ok({ wishlisted: false });
    }
    await prisma.wishlistItem.create({ data: { userId: user.id, productId } });
    return ok({ wishlisted: true });
  });
}
