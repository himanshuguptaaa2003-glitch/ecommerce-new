"use client";

import { useRouter } from "next/navigation";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  async function del() {
    if (!confirm(`Delete "${name}"? This also removes it from bags, wishlists and old orders.`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) alert((await res.json()).error ?? "Could not delete.");
    router.refresh();
  }
  return <button onClick={del} className="text-sm text-rose-dark hover:underline">Delete</button>;
}
