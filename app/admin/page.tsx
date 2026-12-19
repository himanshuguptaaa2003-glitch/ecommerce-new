import OrdersTable from "@/components/admin/OrdersTable";
import { money } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboard() {
  const [revenue, orderCount, productCount, customerCount, lowStock, recent] = await Promise.all([
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true } }),
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count({ where: { isAdmin: false } }),
    prisma.product.count({ where: { stock: { lte: 5 } } }),
    prisma.order.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } }, items: { select: { qty: true } } } }),
  ]);

  const stats = [
    ["💰", "Revenue", money(revenue._sum.total ?? 0)],
    ["📦", "Orders", orderCount],
    ["🛍️", "Products", productCount],
    ["👩", "Customers", customerCount],
    ["⚠️", "Low stock", lowStock],
  ] as const;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map(([icon, label, value]) => (
          <div key={label} className="card p-5">
            <div className="text-2xl">{icon}</div>
            <div className="text-2xl font-bold mt-2">{value}</div>
            <div className="text-sm text-mauve">{label}</div>
          </div>
        ))}
      </div>
      <section>
        <h2 className="text-xl font-semibold mb-3">Recent orders</h2>
        <OrdersTable orders={recent} />
      </section>
    </div>
  );
}
