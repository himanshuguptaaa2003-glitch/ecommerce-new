"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STATUSES = ["PLACED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function StatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);

  async function change(next: string) {
    setValue(next);
    setBusy(true);
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
    if (!res.ok) {
      setValue(status);
      alert((await res.json()).error ?? "Could not update status.");
    }
    router.refresh();
  }

  return (
    <select value={value} disabled={busy} onChange={(e) => change(e.target.value)} className="field !w-auto !py-1.5 text-sm" aria-label="Order status">
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
      ))}
    </select>
  );
}
