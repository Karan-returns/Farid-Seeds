import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getAdminProduct,
  listAdminCategories,
} from "@/modules/admin/product-actions";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminPageHeader } from "@/components/admin/AdminUI";

type Props = { params: Promise<{ id: string }> };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProduct(id),
    listAdminCategories(),
  ]);
  if (!product || product.deletedAt) notFound();

  const variant = product.variants?.[0];

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-leaf">
          ← Back to products
        </Link>
      </div>
      <AdminPageHeader
        title="Edit product"
        subtitle={`Editing “${product.title}”`}
      />
      <div className="mt-8">
        <ProductForm
          categories={categories.map((c) => ({
            id: String(c._id),
            name: c.name,
            type: c.type,
          }))}
          initial={{
            id: String(product._id),
            title: product.title,
            description: product.description ?? "",
            categoryId: String(product.categoryId),
            priceRupees: Math.round((variant?.pricePaise ?? 0) / 100),
            compareAtRupees: variant?.compareAtPaise
              ? Math.round(variant.compareAtPaise / 100)
              : null,
            stock: variant?.quantity ?? 0,
            status: product.status,
            imageUrl: product.images?.[0]?.url ?? "",
            tags: (product.tags ?? []).join(", "),
            light: product.attributes?.light ?? "",
            water: product.attributes?.water ?? "",
            maintenance: product.attributes?.maintenance ?? "",
            petFriendly:
              product.attributes?.petFriendly === true
                ? "yes"
                : product.attributes?.petFriendly === false
                  ? "no"
                  : "",
            featured: product.featured,
            bestseller: product.bestseller,
          }}
        />
      </div>
    </div>
  );
}
