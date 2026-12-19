import ProductCard from "./ProductCard";
import type { ProductWithMeta } from "@/lib/products";

export default function ProductGrid({ products, wished }: { products: ProductWithMeta[]; wished: Set<string> }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} wishlisted={wished.has(p.id)} />
      ))}
    </div>
  );
}
