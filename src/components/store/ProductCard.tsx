import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/utils";
import { getPrimaryPrice } from "@/modules/catalog";

type ProductCardProps = {
  product: {
    slug: string;
    title: string;
    images?: Array<{ url: string; alt?: string }>;
    variants?: Array<{ pricePaise: number; compareAtPaise?: number | null }>;
    bestseller?: boolean;
  };
};

export function ProductCard({ product }: ProductCardProps) {
  const { pricePaise, compareAtPaise } = getPrimaryPrice(product);
  const image = product.images?.[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-leaf"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || product.title}
            fill
            className="object-cover transition duration-500 group-hover:scale-105"
            sizes="(max-width:768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted">
            No image
          </div>
        )}
        {product.bestseller && (
          <span className="absolute left-3 top-3 bg-forest px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-mist">
            Bestseller
          </span>
        )}
      </div>
      <div className="mt-3">
        <h3 className="text-base font-medium text-ink group-hover:text-leaf">
          {product.title}
        </h3>
        <p className="mt-1 flex items-baseline gap-2 text-sm">
          <span className="font-semibold text-forest">
            {formatINR(pricePaise)}
          </span>
          {compareAtPaise && compareAtPaise > pricePaise && (
            <span className="text-muted line-through">
              {formatINR(compareAtPaise)}
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
