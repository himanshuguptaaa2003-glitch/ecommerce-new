import { money } from "@/lib/money";

export default function OrderSummary({ subtotal, count, children }: { subtotal: number; count: number; children?: React.ReactNode }) {
  return (
    <aside className="card p-6 space-y-3 h-fit md:sticky md:top-24">
      <h2 className="text-xl font-semibold">Order summary</h2>
      <div className="flex justify-between text-sm"><span className="text-mauve">Subtotal ({count} {count === 1 ? "item" : "items"})</span><span>{money(subtotal)}</span></div>
      <div className="flex justify-between text-sm"><span className="text-mauve">Delivery</span><span className="text-mint font-semibold">FREE</span></div>
      <div className="border-t border-petal pt-3 flex justify-between text-lg font-bold"><span>Total</span><span className="text-rose">{money(subtotal)}</span></div>
      {children}
    </aside>
  );
}
