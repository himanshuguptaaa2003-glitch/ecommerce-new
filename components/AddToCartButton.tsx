"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "@/components/NavProgress";
import { useState } from "react";

export default function AddToCartButton({ productId, disabled }: { productId: string; disabled?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "added">("idle");
  const [error, setError] = useState("");
  const router = useRouter();
  const path = usePathname();

  async function add() {
    setState("busy");
    setError("");
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty: 1 }),
    });
    if (res.status === 401) return router.push(`/login?next=${encodeURIComponent(path)}`);
    if (!res.ok) {
      setState("idle");
      setError((await res.json()).error ?? "Could not add to bag.");
      return;
    }
    setState("added");
    router.refresh();
    setTimeout(() => setState("idle"), 1800);
  }

  return (
    <div>
      <button onClick={add} disabled={disabled || state === "busy"} className="btn-rose w-full sm:w-auto !px-8">
        {disabled ? "Sold out" : state === "added" ? "Added to bag ✓" : state === "busy" ? "Adding…" : "Add to bag 👜"}
      </button>
      {error && <p className="text-sm text-rose-dark mt-2">{error}</p>}
    </div>
  );
}
