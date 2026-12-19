import ProductForm from "@/components/admin/ProductForm";
import { prisma } from "@/lib/prisma";

export default async function NewProduct() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Add a product</h2>
      <ProductForm
        categories={categories}
        initial={{ name: "", description: "", price: "", mrp: "", stock: 10, categoryId: "", image: "", isFeatured: false }}
      />
    </div>
  );
}
