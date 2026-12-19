import OrdersTable from "@/components/admin/OrdersTable";
import { prisma } from "@/lib/prisma";

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } }, items: { select: { qty: true } } },
  });
  return (
    <div className="space-y-4">
      <p className="text-mauve">{orders.length} orders</p>
      <OrdersTable orders={orders} editable />
    </div>
  );
}
