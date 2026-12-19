"use client";

import { useRouter } from "@/components/NavProgress";
import { useState } from "react";
import type { Address } from "@/lib/address";

export default function AddressForm({ initial }: { initial: Partial<Address> }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/checkout/address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    setBusy(false);
    if (!res.ok) return setError((await res.json()).error ?? "Could not save address.");
    router.push("/checkout/payment");
  }

  const f = (name: keyof Address, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input name={name} defaultValue={initial[name] ?? ""} required className="field mt-1" {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="card p-6 space-y-4">
      <h2 className="text-xl font-semibold">Delivery address 🏡</h2>
      {f("fullName", "Full name", { autoComplete: "name" })}
      {f("phone", "Mobile number", { inputMode: "numeric", maxLength: 10, placeholder: "98XXXXXXXX", autoComplete: "tel-national" })}
      <label className="block">
        <span className="text-sm font-medium">Address</span>
        <textarea name="address" defaultValue={initial.address ?? ""} required rows={3} className="field mt-1" placeholder="House no., street, area" />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        {f("city", "City", { autoComplete: "address-level2" })}
        {f("pincode", "PIN code", { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code" })}
      </div>
      {error && <p className="text-sm text-rose-dark bg-petal/60 rounded-xl px-3 py-2">{error}</p>}
      <button disabled={busy} className="btn-rose w-full">{busy ? "Saving…" : "Continue to payment →"}</button>
    </form>
  );
}
