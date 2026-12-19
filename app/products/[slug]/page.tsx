import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Stars from "@/components/Stars";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";
import ProductGrid from "@/components/ProductGrid";
import { prisma } from "@/lib/prisma";
import { avgRating, productInclude, wishlistIds } from "@/lib/products";
import { currentUser } from "@/lib/auth";
import { money } from "@/lib/money";

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true, reviews: { include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" } } },
  });
  if (!product) notFound();

  const user = await currentUser();
  const [related, wished] = await Promise.all([
    prisma.product.findMany({
      where: { categoryId: product.categoryId, NOT: { id: product.id } },
      include: productInclude,
      take: 4,
    }),
    wishlistIds(user?.id),
  ]);
  const rating = avgRating(product.reviews);
  const discount = product.mrp && product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="text-sm text-mauve mb-6">
        <Link href="/" className="hover:text-rose">Home</Link> /{" "}
        <Link href={`/products?cat=${product.category.slug}`} className="hover:text-rose">{product.category.name}</Link> /{" "}
        <span className="text-plum">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="card relative aspect-square bg-white">
          <Image src={product.image} alt={product.name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-8" />
        </div>
        <div className="space-y-5">
          <span className="text-xs uppercase tracking-widest text-mauve">{product.category.emoji} {product.category.name}</span>
          <h1 className="text-4xl font-semibold">{product.name}</h1>
          <Stars rating={rating} count={product.reviews.length} size="lg" />
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-rose">{money(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="line-through text-mauve">{money(product.mrp!)}</span>
                <span className="bg-petal text-rose-dark text-sm font-semibold px-2 py-0.5 rounded-full">{discount}% off</span>
              </>
            )}
          </div>
          <p className={`text-sm font-medium ${product.stock <= 0 ? "text-rose-dark" : product.stock < 5 ? "text-gold" : "text-mint"}`}>
            {product.stock <= 0 ? "Sold out 😢" : product.stock < 5 ? `Hurry — only ${product.stock} left!` : "In stock ✓"}
          </p>
          <p className="text-mauve leading-relaxed">{product.description}</p>
          <div className="flex flex-wrap gap-3">
            <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
            <WishlistButton productId={product.id} initial={wished.has(product.id)} large />
          </div>
          <p className="text-xs text-mauve">🚚 Free delivery · ↩️ 7-day returns</p>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold mb-4">Reviews ({product.reviews.length})</h2>
        {product.reviews.length === 0 ? (
          <p className="text-mauve">No reviews yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {product.reviews.map((r) => (
              <div key={r.id} className="card p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{r.user.name}</span>
                  <Stars rating={r.rating} />
                </div>
                <p className="text-mauve text-sm">{r.comment}</p>
                <p className="text-xs text-mauve mt-2">{r.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-semibold mb-4">You may also like 💕</h2>
          <ProductGrid products={related} wished={wished} />
        </section>
      )}
    </div>
  );
}
