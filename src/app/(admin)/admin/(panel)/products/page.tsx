import Link from "next/link";
import Image from "next/image";
import { connectMongo } from "@/lib/mongodb";
import { Product } from "@/models";
import { formatINR } from "@/lib/utils";
import { AdminPageHeader, StatusBanner } from "@/components/admin/AdminUI";
import { ProductRowActions } from "@/components/admin/RowActions";

type Props = { searchParams: Promise<{ saved?: string }> };

export default async function AdminProductsPage({ searchParams }: Props) {
  const { saved } = await searchParams;
  await connectMongo();
  const products = await Product.find({ deletedAt: null })
    .sort({ updatedAt: -1 })
    .lean();

  return (
    <div>
      <AdminPageHeader
        title="Products"
        subtitle="Add plants, seeds, pots, and care items. Upload a photo and set the price — then make it live."
        action={
          <Link
            href="/admin/products/new"
            className="bg-forest px-5 py-3 text-sm font-semibold text-mist"
          >
            + Add product
          </Link>
        }
      />

      {saved && (
        <div className="mt-6">
          <StatusBanner kind="ok">
            Product saved successfully. It will show on the website if status is
            “Live”.
          </StatusBanner>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {products.map((p) => (
          <article
            key={String(p._id)}
            className="flex flex-col gap-4 border border-sand bg-cream p-4 sm:flex-row sm:items-center"
          >
            <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-sand">
              {p.images?.[0]?.url ? (
                <Image
                  src={p.images[0].url}
                  alt={p.title}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-muted">
                  No photo
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-forest">{p.title}</p>
              <p className="mt-1 text-sm text-muted">
                {formatINR(p.variants?.[0]?.pricePaise ?? 0)} · Stock{" "}
                {p.variants?.[0]?.quantity ?? 0} ·{" "}
                {p.status === "ACTIVE"
                  ? "Live on website"
                  : p.status === "DRAFT"
                    ? "Hidden draft"
                    : "Archived"}
              </p>
            </div>
            <ProductRowActions
              id={String(p._id)}
              live={p.status === "ACTIVE"}
            />
          </article>
        ))}
        {products.length === 0 && (
          <p className="border border-dashed border-sand p-8 text-center text-muted">
            No products yet. Click “Add product” to create your first one.
          </p>
        )}
      </div>
    </div>
  );
}
