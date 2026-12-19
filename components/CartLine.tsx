"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { money } from "@/lib/money";

type Props = {
  id: string;
  qty: number;
  product: { name: string; slug: string; image: string; price: number; stock: number; category: { name: string } };
};

export default function CartLine({ id, qty, product }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function call(method: "PATCH" | "DELETE", newQty?: number) {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/cart/${id}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: method === "PATCH" ? JSON.stringify({ qty: newQty }) : undefined,
    });
    setBusy(false);
    if (!res.ok) setError((await res.json()).error ?? "Could not update.");
    router.refresh();
  }

  return (
    <div className="card p-4 flex gap-4 items-center">
      <div className="relative w-24 h-24 shrink-0 rounded-2xl bg-blush overflow-hidden">
        <Image src={product.image} alt={product.name} fill sizes="96px" className="object-contain p-2" />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-[11px] uppercase tracking-wider text-mauve">{product.category.name}</span>
        <Link href={`/products/${product.slug}`} className="block font-medium hover:text-rose truncate">{product.name}</Link>
        <p className="text-rose font-semibold">{money(product.price)}</p>
        {error && <p className="text-xs text-rose-dark">{error}</p>}
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center border border-petal rounded-full">
          <button disabled={busy} onClick={() => call("PATCH", qty - 1)} className="w-8 h-8 hover:text-rose" aria-label="Decrease quantity">−</button>
          <span className="w-8 text-center font-semibold">{qty}</span>
          <button disabled={busy || qty >= product.stock} onClick={() => call("PATCH", qty + 1)} className="w-8 h-8 hover:text-rose disabled:opacity-30" aria-label="Increase quantity">+</button>
        </div>
        <p className="font-semibold">{money(product.price * qty)}</p>
        <button disabled={busy} onClick={() => call("DELETE")} className="text-xs text-mauve hover:text-rose-dark underline">Remove</button>
      </div>
    </div>
  );
}
