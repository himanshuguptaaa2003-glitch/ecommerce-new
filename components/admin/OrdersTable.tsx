import Link from "next/link";
import OrderStatusPill, { shortId } from "@/components/OrderStatusPill";
import StatusSelect from "./StatusSelect";
import { money } from "@/lib/money";
import type { OrderStatus } from "@prisma/client";

type Row = {
  id: string; total: number; status: OrderStatus; payMethod: string; createdAt: Date;
  user: { name: string; email: string }; items: { qty: number }[];
};

export default function OrdersTable({ orders, editable }: { orders: Row[]; editable?: boolean }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm min-w-[720px]">
        <thead className="bg-blush text-left text-mauve">
          <tr>
            <th className="p-3 font-medium">Order</th>
            <th className="p-3 font-medium">Customer</th>
            <th className="p-3 font-medium">Items</th>
            <th className="p-3 font-medium">Payment</th>
            <th className="p-3 font-medium">Date</th>
            <th className="p-3 font-medium text-right">Total</th>
            <th className="p-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-petal">
              <td className="p-3"><Link href={`/orders/${o.id}`} className="font-semibold text-rose hover:underline">#{shortId(o.id)}</Link></td>
              <td className="p-3"><div className="font-medium">{o.user.name}</div><div className="text-xs text-mauve">{o.user.email}</div></td>
              <td className="p-3">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
              <td className="p-3">{o.payMethod}</td>
              <td className="p-3 text-mauve">{o.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}</td>
              <td className="p-3 text-right font-semibold">{money(o.total)}</td>
              <td className="p-3">{editable ? <StatusSelect id={o.id} status={o.status} /> : <OrderStatusPill status={o.status} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <p className="p-6 text-center text-mauve">No orders yet.</p>}
    </div>
  );
}
