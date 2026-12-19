import Image from "next/image";
import Link from "next/link";
import Stars from "./Stars";
import WishlistButton from "./WishlistButton";
import { money } from "@/lib/money";
import { avgRating, type ProductWithMeta } from "@/lib/products";

export default function ProductCard({ product, wishlisted }: { product: ProductWithMeta; wishlisted: boolean }) {
  const discount = product.mrp && product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;
  const soldOut = product.stock <= 0;
  return (
    <div className="card overflow-hidden group flex flex-col hover:shadow-[0_10px_30px_-12px_#ff6fa566] transition-shadow">
      <div className="relative aspect-square bg-blush">
        {/* next/image `fill` needs its DIRECT parent positioned — that's this Link. */}
        <Link href={`/products/${product.slug}`} className="absolute inset-0">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className={`object-contain p-4 group-hover:scale-105 transition-transform ${soldOut ? "opacity-50" : ""}`}
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-rose text-white text-xs font-bold px-2 py-1 rounded-full">-{discount}%</span>
        )}
        {soldOut && (
          <span className="absolute bottom-3 left-0 right-0 mx-auto w-fit bg-plum text-white text-xs font-semibold px-3 py-1 rounded-full">Sold out</span>
        )}
        <div className="absolute top-2 right-2">
          <WishlistButton productId={product.id} initial={wishlisted} />
        </div>
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <span className="text-[11px] uppercase tracking-wider text-mauve">{product.category.name}</span>
        <Link href={`/products/${product.slug}`} className="font-medium leading-snug hover:text-rose line-clamp-2">{product.name}</Link>
        <Stars rating={avgRating(product.reviews)} count={product.reviews.length} />
        <div className="mt-auto pt-2 flex items-baseline gap-2">
          <span className="text-rose font-bold text-lg">{money(product.price)}</span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-mauve line-through text-sm">{money(product.mrp)}</span>
          )}
        </div>
      </div>
    </div>
  );
}
