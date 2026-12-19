import Link from "next/link";
import { redirect } from "next/navigation";
import CartLine from "@/components/CartLine";
import EmptyState from "@/components/EmptyState";
import OrderSummary from "@/components/OrderSummary";
import { currentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";

export const metadata = { title: "Your bag · Jahnvi's Shopper Stop" };

export default async function CartPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/cart");
  const { items, subtotal, count } = await getCart(user.id);

  if (items.length === 0) {
    return <EmptyState icon="👜" title="Your bag is empty" text="Looks like you haven't added anything yet. Let's fix that!" href="/products" cta="Start shopping" />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold mb-6">Your bag 👜</h1>
      <div className="grid md:grid-cols-[1fr_340px] gap-8">
        <div className="space-y-4">
          {items.map((i) => (
            <CartLine key={i.id} id={i.id} qty={i.qty} product={i.product} />
          ))}
        </div>
        <OrderSummary subtotal={subtotal} count={count}>
          <Link href="/checkout" className="btn-rose w-full">Proceed to checkout →</Link>
          <Link href="/products" className="block text-center text-sm text-mauve hover:text-rose">Continue shopping</Link>
        </OrderSummary>
      </div>
    </div>
  );
}
