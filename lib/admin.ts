import { prisma } from "./prisma";

export type ProductInput = {
  name: string; description: string; price: number; mrp: number | null;
  stock: number; categoryId: string; image: string; isFeatured: boolean;
};

// One validate-and-clean function shared by create and update.
export function cleanProduct(raw: Record<string, unknown>): { error: string } | { value: ProductInput } {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const n = (v: unknown) => (v === "" || v === null || v === undefined ? NaN : Number(v));
  const name = s(raw.name);
  const description = s(raw.description);
  const price = n(raw.price);
  const mrpRaw = n(raw.mrp);
  const stock = n(raw.stock);
  const image = s(raw.image);
  const categoryId = s(raw.categoryId);

  if (name.length < 3) return { error: "Name must be at least 3 characters." };
  if (!Number.isInteger(price) || price < 1) return { error: "Price must be a whole number of at least ₹1." };
  const mrp = Number.isNaN(mrpRaw) ? null : mrpRaw;
  if (mrp !== null && (!Number.isInteger(mrp) || mrp < price)) return { error: "MRP must be a whole number and not below the price." };
  if (!Number.isInteger(stock) || stock < 0) return { error: "Stock must be 0 or more." };
  if (!/^https?:\/\//i.test(image)) return { error: "Image must be a URL starting with http." };
  if (!categoryId) return { error: "Please choose a category." };

  return { value: { name, description, price, mrp, stock, image, categoryId, isFeatured: raw.isFeatured === true || raw.isFeatured === "on" } };
}

export async function uniqueSlug(name: string, excludeId?: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
  let slug = base;
  for (let i = 2; ; i++) {
    const hit = await prisma.product.findUnique({ where: { slug } });
    if (!hit || hit.id === excludeId) return slug;
    slug = `${base}-${i}`;
  }
}
