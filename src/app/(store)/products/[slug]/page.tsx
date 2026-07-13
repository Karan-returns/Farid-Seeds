import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/modules/catalog";
import { formatINR } from "@/lib/utils";
import { AddToCartButton } from "@/components/store/AddToCartButton";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.seoTitle || product.title,
    description: product.seoDescription || product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const variant = product.variants[0];
  const image = product.images[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: image?.url,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: ((variant?.pricePaise ?? 0) / 100).toFixed(2),
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="fs-container py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden bg-sand">
          {image && (
            <Image
              src={image.url}
              alt={image.alt || product.title}
              fill
              className="object-cover"
              sizes="(max-width:768px) 100vw, 50vw"
              priority
            />
          )}
        </div>
        <div>
          <h1 className="fs-display text-4xl text-forest md:text-5xl">
            {product.title}
          </h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-forest">
              {formatINR(variant?.pricePaise ?? 0)}
            </span>
            {variant?.compareAtPaise &&
              variant.compareAtPaise > variant.pricePaise && (
                <span className="text-muted line-through">
                  {formatINR(variant.compareAtPaise)}
                </span>
              )}
          </p>
          <p className="mt-6 text-muted leading-relaxed">{product.description}</p>

          {product.attributes && (
            <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
              {product.attributes.light && (
                <div>
                  <dt className="text-muted">Light</dt>
                  <dd className="font-medium">{product.attributes.light}</dd>
                </div>
              )}
              {product.attributes.water && (
                <div>
                  <dt className="text-muted">Water</dt>
                  <dd className="font-medium">{product.attributes.water}</dd>
                </div>
              )}
              {product.attributes.maintenance && (
                <div>
                  <dt className="text-muted">Maintenance</dt>
                  <dd className="font-medium">
                    {product.attributes.maintenance}
                  </dd>
                </div>
              )}
              {product.attributes.petFriendly != null && (
                <div>
                  <dt className="text-muted">Pet friendly</dt>
                  <dd className="font-medium">
                    {product.attributes.petFriendly ? "Yes" : "No"}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-8 max-w-sm">
            {variant && (
              <AddToCartButton
                productId={String(product._id)}
                variantId={String(variant._id)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
