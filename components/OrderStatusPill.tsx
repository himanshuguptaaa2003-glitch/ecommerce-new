import type { OrderStatus } from "@prisma/client";

const STYLES: Record<OrderStatus, string> = {
  PLACED: "bg-petal text-rose-dark",
  SHIPPED: "bg-[#fdf1dc] text-[#a07a3c]",
  DELIVERED: "bg-[#ddf4ea] text-[#2f8a66]",
  CANCELLED: "bg-gray-100 text-gray-500",
};
const LABELS: Record<OrderStatus, string> = {
  PLACED: "🎀 Placed",
  SHIPPED: "🚚 Shipped",
  DELIVERED: "✅ Delivered",
  CANCELLED: "✖ Cancelled",
};

export default function OrderStatusPill({ status }: { status: OrderStatus }) {
  return <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${STYLES[status]}`}>{LABELS[status]}</span>;
}

export const shortId = (id: string) => id.slice(-8).toUpperCase();
