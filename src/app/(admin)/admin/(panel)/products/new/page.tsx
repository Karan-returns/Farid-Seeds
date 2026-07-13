import { listAdminCategories } from "@/modules/admin/product-actions";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import Link from "next/link";

export default async function NewProductPage() {
  const categories = await listAdminCategories();

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-leaf">
          ← Back to products
        </Link>
      </div>
      <AdminPageHeader
        title="Add a product"
        subtitle="Fill in the basics. You can change anything later."
      />
      <div className="mt-8">
        <ProductForm
          categories={categories.map((c) => ({
            id: String(c._id),
            name: c.name,
            type: c.type,
          }))}
        />
      </div>
    </div>
  );
}
