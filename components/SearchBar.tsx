"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "@/components/NavProgress";
import { useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        // The query lives in the URL, not in state, so results are shareable.
        const term = q.trim();
        router.push(term ? `/products?q=${encodeURIComponent(term)}` : "/products");
      }}
      className="relative"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search dresses, bags, lipstick…"
        className="field !rounded-full !pl-10 !py-2 text-sm"
        aria-label="Search products"
      />
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mauve text-sm">🔍</span>
    </form>
  );
}
