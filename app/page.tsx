import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { prisma } from "@/lib/prisma";
import { featuredProducts, newArrivals, wishlistIds } from "@/lib/products";
import { currentUser } from "@/lib/auth";

export default async function Home() {
  const user = await currentUser();
  const [categories, fresh, best, wished] = await Promise.all([
    prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } }),
    newArrivals(),
    featuredProducts(),
    wishlistIds(user?.id),
  ]);

  return (
    <div>
      <section className="bg-gradient-to-br from-petal via-blush to-[#ffd3e3]">
        <div className="mx-auto max-w-7xl px-4 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-block bg-white/70 text-rose-dark text-xs font-semibold tracking-widest px-4 py-1.5 rounded-full">NEW SEASON · NEW YOU</span>
            <h1 className="text-4xl md:text-6xl font-semibold leading-tight">
              Pretty finds for <span className="text-rose italic">every</span> mood 🎀
            </h1>
            <p className="text-mauve text-lg max-w-md">Dresses, bags, sparkle and glam — hand-picked and delivered to your door.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="btn-rose">Shop the collection →</Link>
              <Link href="/products?sort=rating" className="btn-ghost">Top rated</Link>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-3 gap-4 text-6xl">
            {["👗", "👜", "💄", "💍", "👠", "👚"].map((e, i) => (
              <div key={e} className={`card aspect-square grid place-items-center shadow-sm ${i % 2 ? "translate-y-6" : ""}`}>{e}</div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4">
        <section className="py-14">
          <h2 className="text-3xl font-semibold mb-6">Shop by category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((c) => (
              <Link key={c.id} href={`/products?cat=${c.slug}`} className="card p-6 text-center hover:border-rose hover:-translate-y-1 transition-all">
                <div className="text-4xl mb-2">{c.emoji}</div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs text-mauve">{c._count.products} items</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="pb-14">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-3xl font-semibold">New arrivals ✨</h2>
            <Link href="/products" className="text-rose font-medium hover:underline">View all →</Link>
          </div>
          <ProductGrid products={fresh.slice(0, 4)} wished={wished} />
        </section>

        <section className="pb-14">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-3xl font-semibold">Bestsellers 💖</h2>
            <Link href="/products?sort=rating" className="text-rose font-medium hover:underline">View all →</Link>
          </div>
          <ProductGrid products={best.slice(0, 4)} wished={wished} />
        </section>

        <section className="grid sm:grid-cols-3 gap-4">
          {[
            ["🚚", "Free delivery", "On every order, no minimum."],
            ["↩️", "7-day returns", "Changed your mind? No stress."],
            ["🔒", "Demo checkout", "Simulated payments — no real money."],
          ].map(([icon, title, text]) => (
            <div key={title} className="card p-6 flex items-center gap-4">
              <span className="text-3xl">{icon}</span>
              <div>
                <div className="font-semibold">{title}</div>
                <div className="text-sm text-mauve">{text}</div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
