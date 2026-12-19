"use client";

import { useRouter } from "@/components/NavProgress";
import { useState } from "react";

type Category = { id: string; name: string; emoji: string };
type Initial = {
  id?: string; name: string; description: string; price: number | ""; mrp: number | null | "";
  stock: number | ""; categoryId: string; image: string; isFeatured: boolean;
};

export default function ProductForm({ categories, initial }: { categories: Category[]; initial: Initial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const editing = Boolean(initial.id);
  const set = (k: keyof Initial, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(editing ? `/api/admin/products/${initial.id}` : "/api/admin/products", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (!res.ok) return setError((await res.json()).error ?? "Could not save.");
    router.push("/admin/products");
    router.refresh();
  }

  const validImage = /^https?:\/\//.test(form.image);

  return (
    <form onSubmit={submit} className="grid lg:grid-cols-[1fr_320px] gap-6">
      <div className="card p-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium">Name</span>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} className="field mt-1" required />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Description</span>
          <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={4} className="field mt-1" />
        </label>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-sm font-medium">Price (₹)</span>
            <input type="number" min={1} step={1} value={form.price} onChange={(e) => set("price", e.target.value)} className="field mt-1" required />
          </label>
          <label className="block">
            <span className="text-sm font-medium">MRP (₹, optional)</span>
            <input type="number" min={1} step={1} value={form.mrp ?? ""} onChange={(e) => set("mrp", e.target.value)} className="field mt-1" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Stock</span>
            <input type="number" min={0} step={1} value={form.stock} onChange={(e) => set("stock", e.target.value)} className="field mt-1" required />
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-medium">Category</span>
          <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="field mt-1" required>
            <option value="">Choose…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-medium">Image URL</span>
          <input value={form.image} onChange={(e) => set("image", e.target.value)} className="field mt-1" placeholder="https://cdn.dummyjson.com/…" required />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="accent-rose w-4 h-4" />
          <span className="text-sm font-medium">Featured (show in Bestsellers)</span>
        </label>
        {error && <p className="text-sm text-rose-dark bg-petal/60 rounded-xl px-3 py-2">{error}</p>}
        <div className="flex gap-3">
          <button disabled={busy} className="btn-rose">{busy ? "Saving…" : editing ? "Save changes" : "Add product"}</button>
          <button type="button" onClick={() => router.push("/admin/products")} className="btn-ghost">Cancel</button>
        </div>
      </div>
      <div className="card p-6 h-fit">
        <p className="text-sm font-medium mb-3">Live preview</p>
        <div className="aspect-square rounded-2xl bg-blush grid place-items-center overflow-hidden">
          {validImage ? (
            // Plain <img> so any host previews, even ones not in next.config.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.image} alt="Preview" className="w-full h-full object-contain p-4" />
          ) : (
            <span className="text-mauve text-sm">Paste an image URL</span>
          )}
        </div>
        <p className="mt-3 font-medium truncate">{form.name || "Product name"}</p>
        <p className="text-rose font-bold">{form.price ? `₹${Number(form.price).toLocaleString("en-IN")}` : "₹—"}</p>
      </div>
    </form>
  );
}
