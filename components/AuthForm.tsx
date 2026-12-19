"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/components/NavProgress";
import { useState } from "react";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("next") ?? "/";
  // Only allow same-site paths, never an external URL.
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setBusy(false);
    if (!res.ok) {
      setError((await res.json()).error ?? "Something went wrong.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const isLogin = mode === "login";
  const other = `${isLogin ? "/signup" : "/login"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8 shadow-[0_20px_50px_-25px_#ff6fa588]">
        <h1 className="text-3xl font-semibold text-center mb-1">{isLogin ? "Welcome back 💕" : "Join the club 🎀"}</h1>
        <p className="text-center text-mauve mb-6">{isLogin ? "Log in to your account" : "Create your free account"}</p>
        <form onSubmit={submit} className="space-y-4">
          {!isLogin && (
            <label className="block">
              <span className="text-sm font-medium">Name</span>
              <input name="name" required className="field mt-1" autoComplete="name" />
            </label>
          )}
          <label className="block">
            <span className="text-sm font-medium">Email</span>
            <input name="email" type="email" required className="field mt-1" autoComplete="email" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Password</span>
            <input name="password" type="password" required minLength={6} className="field mt-1" autoComplete={isLogin ? "current-password" : "new-password"} />
          </label>
          {error && <p className="text-sm text-rose-dark bg-petal/60 rounded-xl px-3 py-2">{error}</p>}
          <button disabled={busy} className="btn-rose w-full">{busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}</button>
        </form>
        <p className="text-center text-sm text-mauve mt-6">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link href={other} className="text-rose font-semibold hover:underline">{isLogin ? "Create an account" : "Log in"}</Link>
        </p>
        {isLogin && (
          <div className="mt-6 rounded-2xl border border-dashed border-rose bg-blush p-4 text-xs space-y-1">
            <p className="font-semibold text-plum">Demo accounts</p>
            <p>Shopper: <code>jahnvi@example.com</code> / <code>jahnvi123</code></p>
            <p>Admin: <code>admin@shopperstop.com</code> / <code>admin123</code></p>
          </div>
        )}
      </div>
    </div>
  );
}
