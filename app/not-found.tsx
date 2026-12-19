import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="text-7xl mb-4">🎀</p>
      <h1 className="text-6xl font-semibold text-rose mb-2">404</h1>
      <h2 className="text-2xl font-semibold mb-3">Oops, this page wandered off!</h2>
      <p className="text-mauve mb-8">We couldn&apos;t find what you were looking for. Maybe it sold out?</p>
      <Link href="/" className="btn-rose">Back to the shop</Link>
    </div>
  );
}
