"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "@/components/NavProgress";
import { useState } from "react";

export default function WishlistButton({ productId, initial, large }: { productId: string; initial: boolean; large?: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const path = usePathname();

  async function toggle() {
    setBusy(true);
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    setBusy(false);
    if (res.status === 401) return router.push(`/login?next=${encodeURIComponent(path)}`);
    if (res.ok) {
      const data = await res.json();
      setOn(data.wishlisted);
      router.refresh();
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={on}
      className={
        large
          ? "btn-ghost"
          : "w-9 h-9 rounded-full bg-white/90 shadow grid place-items-center text-lg hover:scale-110 transition-transform"
      }
    >
      <span className={on ? "text-rose" : "text-mauve"}>{on ? "♥" : "♡"}</span>
      {large && <span>{on ? "Wishlisted" : "Wishlist"}</span>}
    </button>
  );
}
