"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "@/components/NavProgress";

const PRICES = [
  { label: "Under ₹1,000", min: "", max: "1000" },
  { label: "₹1,000 – ₹3,000", min: "1000", max: "3000" },
  { label: "₹3,000 – ₹7,000", min: "3000", max: "7000" },
  { label: "Over ₹7,000", min: "7000", max: "" },
];

// Each click rewrites the keys it owns and keeps every other key in the URL.
function useSetParams() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  return (changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    router.push(qs ? `${path}?${qs}` : path);
  };
}

export default function Filters({ categories }: { categories: { name: string; slug: string; emoji: string }[] }) {
  const params = useSearchParams();
  const set = useSetParams();
  const cat = params.get("cat") ?? "";
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";

  const item = (active: boolean) =>
    `w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${active ? "bg-petal text-rose-dark font-semibold" : "hover:bg-blush"}`;

  return (
    <aside className="card p-5 space-y-6 h-fit md:sticky md:top-24">
      <div>
        <h3 className="font-semibold mb-2">Category</h3>
        <button className={item(!cat)} onClick={() => set({ cat: "" })}>✨ All</button>
        {categories.map((c) => (
          <button key={c.slug} className={item(cat === c.slug)} onClick={() => set({ cat: c.slug })}>
            {c.emoji} {c.name}
          </button>
        ))}
      </div>
      <div>
        <h3 className="font-semibold mb-2">Price</h3>
        <button className={item(!min && !max)} onClick={() => set({ min: "", max: "" })}>Any price</button>
        {PRICES.map((p) => (
          <button key={p.label} className={item(min === p.min && max === p.max)} onClick={() => set({ min: p.min, max: p.max })}>
            {p.label}
          </button>
        ))}
      </div>
    </aside>
  );
}

export function SortSelect() {
  const params = useSearchParams();
  const set = useSetParams();
  return (
    <select
      value={params.get("sort") ?? ""}
      onChange={(e) => set({ sort: e.target.value })}
      className="field !w-auto !rounded-full !py-2 text-sm"
      aria-label="Sort products"
    >
      <option value="">Newest</option>
      <option value="price_asc">Price: low to high</option>
      <option value="price_desc">Price: high to low</option>
      <option value="rating">Top rated</option>
      <option value="name">Name A–Z</option>
    </select>
  );
}
