import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import data from "./products.json";

const prisma = new PrismaClient();

const COMMENTS: Record<number, string[]> = {
  5: [
    "Absolutely love it! Looks even prettier in person 💕",
    "Perfect quality, fast delivery. Will buy again!",
    "Got so many compliments wearing this. 10/10.",
    "Exactly like the photos. Super happy with it!",
  ],
  4: [
    "Really nice, just took a little longer to arrive.",
    "Good value for the price. Colour is lovely.",
    "Pretty and well made — sizing runs slightly small.",
  ],
  3: [
    "It's okay. Nice design but the material could be better.",
    "Decent, but not quite what I expected from the photos.",
  ],
};

function pick<T>(arr: T[], i: number) {
  return arr[i % arr.length];
}

async function main() {
  // Delete in dependency order (children first) so the seed can be re-run.
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const hash = (p: string) => bcrypt.hash(p, 10);

  await prisma.user.create({
    data: { name: "Admin", email: "admin@shopperstop.com", passwordHash: await hash("admin123"), isAdmin: true },
  });
  const shoppers = await Promise.all([
    prisma.user.create({ data: { name: "Jahnvi", email: "jahnvi@example.com", passwordHash: await hash("jahnvi123") } }),
    prisma.user.create({ data: { name: "Riya Sharma", email: "riya@example.com", passwordHash: await hash("riya123") } }),
    prisma.user.create({ data: { name: "Ananya Patel", email: "ananya@example.com", passwordHash: await hash("ananya123") } }),
  ]);

  const catIds: Record<string, string> = {};
  for (const c of data.categories) {
    const row = await prisma.category.create({ data: c });
    catIds[c.slug] = row.id;
  }

  // Round-robin across categories (dress, top, bag, jewel, beauty, shoe, dress, ...)
  // so "New arrivals" (sorted by createdAt) shows a mix of kinds.
  const byCat = data.categories.map((c) => data.products.filter((p) => p.category === c.slug));
  const ordered: typeof data.products = [];
  const longest = Math.max(...byCat.map((l) => l.length));
  for (let i = 0; i < longest; i++) for (const list of byCat) if (list[i]) ordered.push(list[i]);

  const start = Date.now() - ordered.length * 60_000;
  for (const [i, p] of ordered.entries()) {
    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        mrp: p.mrp,
        image: p.image,
        stock: p.stock,
        isFeatured: i % 4 === 0,
        createdAt: new Date(start + i * 60_000),
        categoryId: catIds[p.category],
      },
    });

    const reviewCount = (i % 3) + 1;
    for (let r = 0; r < reviewCount; r++) {
      const rating = p.rating >= 4.5 ? 5 - (r % 2) : p.rating >= 3.5 ? 4 + ((i + r) % 2) : 3 + ((i + r) % 2);
      await prisma.review.create({
        data: {
          rating,
          comment: pick(COMMENTS[rating], i + r),
          userId: shoppers[(i + r) % shoppers.length].id,
          productId: product.id,
        },
      });
    }
  }

  console.log(`Seeded ${data.categories.length} categories, ${ordered.length} products, 4 users.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
