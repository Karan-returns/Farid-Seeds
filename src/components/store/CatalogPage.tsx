import { listProducts } from "@/modules/catalog";
import { ProductCard } from "@/components/store/ProductCard";

type Props = {
  title: string;
  type: string;
  description?: string;
};

export async function CatalogPage({ title, type, description }: Props) {
  const { items, total } = await listProducts({ type, limit: 24 });

  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">{title}</h1>
      {description && <p className="mt-3 max-w-2xl text-muted">{description}</p>}
      <p className="mt-2 text-sm text-muted">{total} products</p>
      <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={String(p._id)} product={p} />
        ))}
      </div>
      {items.length === 0 && (
        <p className="mt-10 text-muted">No products in this category yet.</p>
      )}
    </div>
  );
}
