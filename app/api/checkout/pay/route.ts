import { bad, body, guard, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { clearAddress, readAddress } from "@/lib/address";
import { getCart } from "@/lib/cart";
import { paymentRef, validateCard, type CardInput } from "@/lib/payment";
import { prisma } from "@/lib/prisma";

// SIMULATED payment. This route never contacts a bank or payment gateway.
export async function POST(req: Request) {
  return guard(async () => {
    const user = await requireUser();
    const address = await readAddress();
    if (!address) return bad("Please add a delivery address first.");

    const b = await body<{ method?: string; card?: CardInput }>(req);
    const method = b.method === "COD" ? "COD" : "CARD";
    if (method === "CARD") {
      const err = validateCard(b.card ?? {});
      if (err) return bad(err);
    }

    const { items, subtotal } = await getCart(user.id);
    if (items.length === 0) return bad("Your bag is empty.");
    for (const i of items) {
      if (i.qty > i.product.stock) {
        return bad(i.product.stock <= 0 ? `${i.product.name} just sold out.` : `Only ${i.product.stock} of ${i.product.name} left — please update your bag.`);
      }
    }

    const ref = method === "COD" ? `COD-${paymentRef().slice(4)}` : paymentRef();
    const last4 = (b.card?.number ?? "").replace(/\D/g, "").slice(-4);

    // Everything below happens in ONE transaction: either all of it commits or
    // none of it does. Without this, a failure halfway could take payment and
    // leave the customer with no order, or sell the same last item twice.
    const order = await prisma.$transaction(async (tx) => {
      for (const i of items) {
        // Conditional decrement: only succeeds if enough stock is still there,
        // which protects against two shoppers buying the last item at once.
        const updated = await tx.product.updateMany({
          where: { id: i.productId, stock: { gte: i.qty } },
          data: { stock: { decrement: i.qty } },
        });
        if (updated.count === 0) throw new Error(`OUT_OF_STOCK:${i.product.name}`);
      }
      const created = await tx.order.create({
        data: {
          userId: user.id,
          total: subtotal,
          ...address,
          payMethod: method === "COD" ? "Cash on delivery" : `Card •••• ${last4}`,
          paymentRef: ref,
          items: {
            // Copy name, price and image so the receipt never changes later.
            create: items.map((i) => ({
              productId: i.productId,
              name: i.product.name,
              price: i.product.price,
              image: i.product.image,
              qty: i.qty,
            })),
          },
        },
      });
      await tx.cartItem.deleteMany({ where: { userId: user.id } });
      return created;
    }).catch((e: unknown) => {
      if (e instanceof Error && e.message.startsWith("OUT_OF_STOCK:")) return e.message.slice(13);
      throw e;
    });

    if (typeof order === "string") return bad(`${order} just sold out. Please update your bag.`, 409);
    await clearAddress();
    return ok({ orderId: order.id }, 201);
  });
}
