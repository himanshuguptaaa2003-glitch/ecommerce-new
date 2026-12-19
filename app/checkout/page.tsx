import { redirect } from "next/navigation";
import AddressForm from "@/components/AddressForm";
import BagMini from "@/components/BagMini";
import OrderSummary from "@/components/OrderSummary";
import Steps from "@/components/Steps";
import { currentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { readAddress } from "@/lib/address";

export const metadata = { title: "Checkout · Jahnvi's Shopper Stop" };

export default async function CheckoutPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/checkout");
  const { items, subtotal, count } = await getCart(user.id);
  if (items.length === 0) redirect("/cart");
  const saved = await readAddress();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold mb-4 text-center">Checkout</h1>
      <Steps current={0} />
      <div className="grid md:grid-cols-[1fr_340px] gap-8">
        <AddressForm initial={saved ?? { fullName: user.name }} />
        <OrderSummary subtotal={subtotal} count={count}>
          <BagMini items={items} />
        </OrderSummary>
      </div>
    </div>
  );
}
