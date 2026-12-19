import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import OrderStatusPill, { shortId } from "@/components/OrderStatusPill";
import PrintButton from "@/components/PrintButton";
import Steps from "@/components/Steps";
import { currentUser } from "@/lib/auth";
import { money } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const { placed } = await searchParams;
  const user = await currentUser();
  if (!user) redirect(`/login?next=/orders/${id}`);

  const order = await prisma.order.findUnique({ where: { id }, include: { items: true, user: { select: { name: true, email: true } } } });
  // SECURITY: never let someone read another person's order by guessing an id.
  if (!order || (order.userId !== user.id && !user.isAdmin)) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {placed === "1" && (
        <>
          <Steps current={2} />
          <div className="card !bg-[#e9f8f1] !border-mint p-6 text-center mb-8 no-print">
            <h1 className="text-3xl font-semibold mb-1">Order placed! 🎀</h1>
            <p className="text-mauve">Thank you, {order.fullName.split(" ")[0]}! We&apos;re getting your goodies ready.</p>
          </div>
        </>
      )}

      <div className="card p-6 md:p-8 space-y-8">
        <div className="flex flex-wrap justify-between gap-4 items-start">
          <div>
            <p className="font-display italic text-2xl text-rose">Jahnvi&apos;s Shopper Stop</p>
            <h2 className="text-xl font-semibold mt-1">Receipt · Order #{shortId(order.id)}</h2>
            <p className="text-sm text-mauve">{order.createdAt.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}</p>
          </div>
          <div className="flex items-center gap-3">
            <OrderStatusPill status={order.status} />
            <PrintButton />
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-mauve border-b border-petal">
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 font-medium text-center">Qty</th>
              <th className="py-2 font-medium text-right">Price</th>
              <th className="py-2 font-medium text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} className="border-b border-petal/60">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 shrink-0 rounded-xl bg-blush">
                      <Image src={i.image} alt={i.name} fill sizes="48px" className="object-contain p-1" />
                    </div>
                    {i.name}
                  </div>
                </td>
                <td className="py-3 text-center">{i.qty}</td>
                <td className="py-3 text-right">{money(i.price)}</td>
                <td className="py-3 text-right font-medium">{money(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3} className="pt-4 text-right text-mauve">Delivery</td><td className="pt-4 text-right text-mint font-semibold">FREE</td></tr>
            <tr><td colSpan={3} className="pt-2 text-right font-bold">Total</td><td className="pt-2 text-right font-bold text-rose text-lg">{money(order.total)}</td></tr>
          </tfoot>
        </table>

        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <div className="rounded-2xl bg-blush p-5">
            <h3 className="font-semibold mb-2">Delivery address</h3>
            <p className="font-medium">{order.fullName}</p>
            <p className="text-mauve">{order.address}</p>
            <p className="text-mauve">{order.city} – {order.pincode}</p>
            <p className="text-mauve">📞 {order.phone}</p>
          </div>
          <div className="rounded-2xl bg-blush p-5">
            <h3 className="font-semibold mb-2">Payment</h3>
            <p><span className="text-mauve">Method:</span> {order.payMethod}</p>
            <p><span className="text-mauve">Reference:</span> <code>{order.paymentRef}</code></p>
            <p><span className="text-mauve">Amount:</span> <strong>{money(order.total)}</strong></p>
            <p className="text-xs text-mauve mt-2">This payment was simulated for a school project — no real money was charged.</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-3 no-print">
        <Link href="/orders" className="btn-ghost">← All orders</Link>
        <Link href="/products" className="btn-rose">Keep shopping</Link>
      </div>
    </div>
  );
}
