import { redirect } from "next/navigation";
import EmptyState from "@/components/EmptyState";
import ProductGrid from "@/components/ProductGrid";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";

export const metadata = { title: "Wishlist · Jahnvi's Shopper Stop" };

export default async function WishlistPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/wishlist");
  const rows = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    include: { product: { include: productInclude } },
    orderBy: { createdAt: "desc" },
  });
  if (rows.length === 0) {
    return <EmptyState icon="💗" title="No favourites yet" text="Tap the heart on anything you love and it'll be saved here." href="/products" cta="Browse products" />;
  }
  const products = rows.map((r) => r.product);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-semibold mb-6">Your wishlist 💗</h1>
      <ProductGrid products={products} wished={new Set(products.map((p) => p.id))} />
    </div>
  );
}
