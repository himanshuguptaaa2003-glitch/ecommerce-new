import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { prisma } from "@/lib/prisma";

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Edit “{product.name}”</h2>
      <ProductForm
        categories={categories}
        initial={{
          id: product.id, name: product.name, description: product.description, price: product.price,
          mrp: product.mrp, stock: product.stock, categoryId: product.categoryId, image: product.image, isFeatured: product.isFeatured,
        }}
      />
    </div>
  );
}
