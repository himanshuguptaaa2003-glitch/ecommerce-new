import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

export const productInclude = {
  category: true,
  reviews: { select: { rating: true } },
} satisfies Prisma.ProductInclude;

export type ProductWithMeta = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function avgRating(reviews: { rating: number }[]) {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((s, r) => s + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

export type ListParams = { q?: string; cat?: string; min?: string; max?: string; sort?: string };

export async function listProducts({ q, cat, min, max, sort }: ListParams) {
  const where: Prisma.ProductWhereInput = {};
  if (q?.trim()) {
    const term = q.trim();
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
      { category: { name: { contains: term, mode: "insensitive" } } },
    ];
  }
  if (cat) where.category = { slug: cat };
  const minN = Number(min);
  const maxN = Number(max);
  if (min || max) {
    where.price = {};
    if (min && Number.isFinite(minN)) where.price.gte = minN;
    if (max && Number.isFinite(maxN)) where.price.lte = maxN;
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sort === "price_asc"
      ? { price: "asc" }
      : sort === "price_desc"
        ? { price: "desc" }
        : sort === "name"
          ? { name: "asc" }
          : { createdAt: "desc" };

  const products = await prisma.product.findMany({ where, orderBy, include: productInclude });
  // Average rating is computed in JS, so this sort happens after the query.
  if (sort === "rating") products.sort((a, b) => avgRating(b.reviews) - avgRating(a.reviews));
  return products;
}

export function featuredProducts() {
  return prisma.product.findMany({
    where: { isFeatured: true },
    include: productInclude,
    orderBy: { createdAt: "desc" },
    take: 8,
  });
}

export function newArrivals() {
  return prisma.product.findMany({ include: productInclude, orderBy: { createdAt: "desc" }, take: 8 });
}

export async function wishlistIds(userId?: string | null) {
  if (!userId) return new Set<string>();
  const rows = await prisma.wishlistItem.findMany({ where: { userId }, select: { productId: true } });
  return new Set(rows.map((r) => r.productId));
}
