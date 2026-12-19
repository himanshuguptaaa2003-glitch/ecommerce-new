import Link from "next/link";

export default function EmptyState({
  icon, title, text, href, cta,
}: { icon: string; title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="card p-12 text-center max-w-lg mx-auto my-10">
      <div className="text-6xl mb-4">{icon}</div>
      <h2 className="text-2xl font-semibold mb-2">{title}</h2>
      <p className="text-mauve mb-6">{text}</p>
      {href && cta && <Link href={href} className="btn-rose">{cta}</Link>}
    </div>
  );
}
