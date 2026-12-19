import { Suspense } from "react";
import Filters, { SortSelect } from "@/components/Filters";
import ProductGrid from "@/components/ProductGrid";
import EmptyState from "@/components/EmptyState";
import { prisma } from "@/lib/prisma";
import { listProducts, wishlistIds } from "@/lib/products";
import { currentUser } from "@/lib/auth";

export const metadata = { title: "Shop · Jahnvi's Shopper Stop" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const sp = await searchParams;
  const params = { q: one(sp.q), cat: one(sp.cat), min: one(sp.min), max: one(sp.max), sort: one(sp.sort) };
  const user = await currentUser();
  const [products, categories, wished] = await Promise.all([
    listProducts(params),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    wishlistIds(user?.id),
  ]);
  const catName = categories.find((c) => c.slug === params.cat)?.name;
  const title = params.q ? `Results for “${params.q}”` : catName ?? "All products";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 grid md:grid-cols-[230px_1fr] gap-8">
      <Suspense fallback={null}>
        <Filters categories={categories} />
      </Suspense>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-3xl font-semibold">{title}</h1>
            <p className="text-mauve text-sm">{products.length} {products.length === 1 ? "item" : "items"}</p>
          </div>
          <Suspense fallback={null}>
            <SortSelect />
          </Suspense>
        </div>
        {products.length ? (
          <ProductGrid products={products} wished={wished} />
        ) : (
          <EmptyState icon="🔎" title="Nothing matches… yet!" text="Try a different search word or clear some filters." href="/products" cta="Clear filters" />
        )}
      </div>
    </div>
  );
}
