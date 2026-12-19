"use client";

import { useRouter } from "@/components/NavProgress";
import { useState } from "react";
import { money } from "@/lib/money";

const groups = (v: string) => v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
const expiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function PaymentForm({ total }: { total: number }) {
  const router = useRouter();
  const [method, setMethod] = useState<"CARD" | "COD">("CARD");
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvv: "" });
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 2000)); // pretend the "bank" is thinking
    const res = await fetch("/api/checkout/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, card: method === "CARD" ? card : undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setProcessing(false);
      return setError(data.error ?? "Payment failed.");
    }
    router.push(`/orders/${data.orderId}?placed=1`);
    router.refresh();
  }

  const opt = (m: "CARD" | "COD", label: string, icon: string) => (
    <label className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer ${method === m ? "border-rose bg-blush" : "border-petal"}`}>
      <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-rose" />
      <span className="text-xl">{icon}</span>
      <span className="font-medium">{label}</span>
    </label>
  );

  return (
    <form onSubmit={pay} className="card p-6 space-y-5 relative">
      <div className="rounded-2xl border-2 border-dashed border-rose bg-petal/50 p-4 text-sm">
        <strong>🔒 Demo payment — no real money.</strong> No bank or payment gateway is contacted. Please do not type a real card number.
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {opt("CARD", "Credit / debit card", "💳")}
        {opt("COD", "Cash on delivery", "💵")}
      </div>

      {method === "CARD" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCard({ name: card.name || "Jahnvi", number: "4242 4242 4242 4242", expiry: "12/30", cvv: "123" })}
              className="text-sm text-rose font-semibold hover:underline"
            >
              ✨ Fill test card
            </button>
          </div>
          <label className="block">
            <span className="text-sm font-medium">Name on card</span>
            <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} className="field mt-1" autoComplete="off" required />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Card number</span>
            <input value={card.number} onChange={(e) => setCard({ ...card, number: groups(e.target.value) })} inputMode="numeric" placeholder="4242 4242 4242 4242" className="field mt-1 font-mono tracking-wider" autoComplete="off" required />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-medium">Expiry</span>
              <input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: expiry(e.target.value) })} inputMode="numeric" placeholder="MM/YY" className="field mt-1 font-mono" autoComplete="off" required />
            </label>
            <label className="block">
              <span className="text-sm font-medium">CVV</span>
              <input value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })} inputMode="numeric" type="password" placeholder="•••" className="field mt-1 font-mono" autoComplete="off" required />
            </label>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-rose-dark bg-petal/60 rounded-xl px-3 py-2">{error}</p>}
      <button disabled={processing} className="btn-rose w-full !py-3 text-lg">
        {method === "COD" ? `Place order · ${money(total)}` : `Pay ${money(total)}`}
      </button>

      {processing && (
        <div className="absolute inset-0 rounded-3xl bg-white/90 grid place-items-center">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full border-4 border-petal border-t-rose animate-spin" />
            <p className="font-semibold">Processing your payment…</p>
            <p className="text-xs text-mauve">(simulated — nothing is charged)</p>
          </div>
        </div>
      )}
    </form>
  );
}
