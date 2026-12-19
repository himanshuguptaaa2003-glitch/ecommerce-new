import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import EmptyState from "@/components/EmptyState";
import OrderStatusPill, { shortId } from "@/components/OrderStatusPill";
import { currentUser } from "@/lib/auth";
import { money } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "My orders · Jahnvi's Shopper Stop" };

export default async function OrdersPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/orders");
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  if (orders.length === 0) {
    return <EmptyState icon="📦" title="No orders yet" text="When you place an order it'll show up here." href="/products" cta="Go shopping" />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold mb-6">My orders 📦</h1>
      <div className="space-y-4">
        {orders.map((o) => {
          const count = o.items.reduce((s, i) => s + i.qty, 0);
          return (
            <Link key={o.id} href={`/orders/${o.id}`} className="card p-5 flex flex-wrap items-center gap-5 hover:border-rose transition-colors">
              <div className="flex -space-x-3">
                {o.items.slice(0, 4).map((i) => (
                  <div key={i.id} className="relative w-14 h-14 rounded-full bg-blush border-2 border-white overflow-hidden">
                    <Image src={i.image} alt={i.name} fill sizes="56px" className="object-contain p-1" />
                  </div>
                ))}
              </div>
              <div className="flex-1 min-w-40">
                <p className="font-semibold">Order #{shortId(o.id)}</p>
                <p className="text-sm text-mauve">
                  {o.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })} · {count} {count === 1 ? "item" : "items"}
                </p>
              </div>
              <OrderStatusPill status={o.status} />
              <p className="font-bold text-rose text-lg">{money(o.total)}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
