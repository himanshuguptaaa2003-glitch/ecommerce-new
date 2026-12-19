import { bad, body, guard, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";

export async function GET() {
  return guard(async () => {
    const user = await requireUser();
    return ok(await getCart(user.id));
  });
}

export async function POST(req: Request) {
  return guard(async () => {
    const user = await requireUser();
    const b = await body<{ productId?: string; qty?: number }>(req);
    const qty = Math.max(1, Math.floor(Number(b.qty ?? 1)) || 1);
    const product = b.productId ? await prisma.product.findUnique({ where: { id: b.productId } }) : null;
    if (!product) return bad("Product not found.", 404);

    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: user.id, productId: product.id } },
    });
    const newQty = (existing?.qty ?? 0) + qty;
    if (newQty > product.stock) {
      return bad(product.stock <= 0 ? "Sorry, this item is sold out." : `Only ${product.stock} in stock — you already have ${existing?.qty ?? 0} in your bag.`);
    }
    // Upsert on the [userId, productId] unique key: adding again bumps the qty.
    const item = await prisma.cartItem.upsert({
      where: { userId_productId: { userId: user.id, productId: product.id } },
      create: { userId: user.id, productId: product.id, qty },
      update: { qty: newQty },
    });
    return ok(item, 201);
  });
}
