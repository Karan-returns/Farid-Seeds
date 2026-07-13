import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/modules/catalog";
import { ProductCard } from "@/components/store/ProductCard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const { items } = await listProducts({ collection: slug, limit: 24 });
  const title = slug.replace(/-/g, " ");

  return (
    <div className="fs-container py-12">
      <p className="text-sm text-muted">
        <Link href="/" className="hover:text-leaf">
          Home
        </Link>{" "}
        / Collections
      </p>
      <h1 className="fs-display mt-2 text-4xl capitalize text-forest md:text-5xl">
        {title}
      </h1>
      <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={String(p._id)} product={p} />
        ))}
      </div>
      {items.length === 0 && (
        <p className="mt-10 text-muted">No products in this collection.</p>
      )}
    </div>
  );
}
