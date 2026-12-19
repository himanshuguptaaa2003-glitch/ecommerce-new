import Link from "next/link";
import { redirect } from "next/navigation";
import OrderSummary from "@/components/OrderSummary";
import PaymentForm from "@/components/PaymentForm";
import Steps from "@/components/Steps";
import { currentUser } from "@/lib/auth";
import { getCart } from "@/lib/cart";
import { readAddress } from "@/lib/address";

export const metadata = { title: "Payment · Jahnvi's Shopper Stop" };

export default async function PaymentPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/checkout");
  const { items, subtotal, count } = await getCart(user.id);
  if (items.length === 0) redirect("/cart");
  const address = await readAddress();
  if (!address) redirect("/checkout");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold mb-4 text-center">Payment</h1>
      <Steps current={1} />
      <div className="grid md:grid-cols-[1fr_340px] gap-8">
        <PaymentForm total={subtotal} />
        <div className="space-y-6">
          <div className="card p-6 text-sm">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">Delivering to</h2>
              <Link href="/checkout" className="text-rose font-semibold hover:underline">Change</Link>
            </div>
            <p className="font-medium">{address.fullName}</p>
            <p className="text-mauve">{address.address}</p>
            <p className="text-mauve">{address.city} – {address.pincode}</p>
            <p className="text-mauve">📞 {address.phone}</p>
          </div>
          <OrderSummary subtotal={subtotal} count={count} />
        </div>
      </div>
    </div>
  );
}
