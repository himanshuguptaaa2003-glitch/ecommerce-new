import Image from "next/image";
import Link from "next/link";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import { money } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export default async function AdminProducts() {
  const products = await prisma.product.findMany({
    include: { category: true, _count: { select: { reviews: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-mauve">{products.length} products</p>
        <Link href="/admin/products/new" className="btn-rose">+ Add product</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead className="bg-blush text-left text-mauve">
            <tr>
              <th className="p-3 font-medium">Product</th>
              <th className="p-3 font-medium">Category</th>
              <th className="p-3 font-medium">Reviews</th>
              <th className="p-3 font-medium text-right">Price</th>
              <th className="p-3 font-medium text-right">Stock</th>
              <th className="p-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-petal">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 shrink-0 rounded-xl bg-blush">
                      <Image src={p.image} alt={p.name} fill sizes="48px" className="object-contain p-1" unoptimized={!p.image.includes("cdn.dummyjson.com")} />
                    </div>
                    <Link href={`/products/${p.slug}`} className="font-medium hover:text-rose">{p.name}</Link>
                    {p.isFeatured && <span title="Featured" className="text-gold">★</span>}
                  </div>
                </td>
                <td className="p-3">{p.category.emoji} {p.category.name}</td>
                <td className="p-3">{p._count.reviews}</td>
                <td className="p-3 text-right font-semibold">{money(p.price)}</td>
                <td className="p-3 text-right">
                  <span className={p.stock <= 5 ? "bg-petal text-rose-dark font-bold px-2 py-0.5 rounded-full" : ""}>{p.stock}</span>
                </td>
                <td className="p-3 text-right space-x-3 whitespace-nowrap">
                  <Link href={`/admin/products/${p.id}`} className="text-rose font-semibold hover:underline">Edit</Link>
                  <DeleteProductButton id={p.id} name={p.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
