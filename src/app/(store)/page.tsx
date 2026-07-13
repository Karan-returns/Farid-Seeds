import Link from "next/link";
import Image from "next/image";
import { listProducts } from "@/modules/catalog";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

const categories = [
  {
    title: "Plants",
    href: "/plants",
    image: "https://picsum.photos/seed/fs-plants/800/1000",
  },
  {
    title: "Seeds",
    href: "/seeds",
    image: "https://picsum.photos/seed/fs-seeds/800/1000",
  },
  {
    title: "Pots",
    href: "/pots",
    image: "https://picsum.photos/seed/fs-pots/800/1000",
  },
  {
    title: "Plant Care",
    href: "/plant-care",
    image: "https://picsum.photos/seed/fs-care/800/1000",
  },
];

export default async function HomePage() {
  const [{ items: bestsellers }, { items: featured }] = await Promise.all([
    listProducts({ bestseller: true, limit: 4 }),
    listProducts({ featured: true, limit: 4 }),
  ]);

  return (
    <div>
      <section className="relative min-h-[88vh] overflow-hidden">
        <Image
          src="https://picsum.photos/seed/fs-hero/2000/1400"
          alt="Lush garden foliage"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest/85 via-forest/55 to-transparent" />
        <div className="fs-container relative flex min-h-[88vh] flex-col justify-center py-20 text-mist">
          <p
            className="fs-display text-5xl leading-none md:text-7xl lg:text-8xl"
            style={{ animation: "rise 0.9s ease both" }}
          >
            FaridSeeds
          </p>
          <h1
            className="mt-5 max-w-xl text-xl text-sage md:text-2xl"
            style={{ animation: "rise 0.9s ease 0.12s both" }}
          >
            Plants, seeds, and garden care that make every space feel alive.
          </h1>
          <div
            className="mt-8 flex flex-wrap gap-3"
            style={{ animation: "rise 0.9s ease 0.22s both" }}
          >
            <Link
              href="/plants"
              className="bg-highlight px-6 py-3 text-sm font-semibold text-forest transition hover:bg-white"
            >
              Shop Plants
            </Link>
            <Link
              href="/garden-services"
              className="border border-mist/50 px-6 py-3 text-sm font-semibold text-mist transition hover:bg-white/10"
            >
              Book Garden Services
            </Link>
          </div>
        </div>
        <style>{`
          @keyframes rise {
            from { opacity: 0; transform: translateY(18px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </section>

      <section className="fs-container py-16">
        <h2 className="fs-display text-3xl text-forest md:text-4xl">
          Shop by category
        </h2>
        <p className="mt-2 max-w-lg text-muted">
          Everything you need to grow — from seedling to styled space.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.href} href={c.href} className="group relative block overflow-hidden">
              <div className="relative aspect-[3/4]">
                <Image
                  src={c.image}
                  alt={c.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/70 to-transparent" />
                <span className="absolute bottom-4 left-4 text-lg font-semibold text-white">
                  {c.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="fs-grain py-16">
        <div className="fs-container">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="fs-display text-3xl text-forest md:text-4xl">
                Bestsellers
              </h2>
              <p className="mt-2 text-muted">Loved by plant parents across India.</p>
            </div>
            <Link href="/collections/bestsellers" className="text-sm font-semibold text-leaf">
              View all
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
            {bestsellers.map((p) => (
              <ProductCard key={String(p._id)} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="fs-container py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="fs-display text-3xl text-forest md:text-4xl">
              Professional garden services
            </h2>
            <p className="mt-4 text-muted">
              From vertical gardens to corporate plant rentals — design,
              install, and maintain with FaridSeeds experts in Mumbai, Pune, and
              Bangalore.
            </p>
            <Link
              href="/garden-services"
              className="mt-6 inline-block bg-forest px-6 py-3 text-sm font-semibold text-mist"
            >
              Explore services
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="https://picsum.photos/seed/fs-services-home/1200/900"
              alt="Office greenery"
              fill
              className="object-cover"
              sizes="50vw"
            />
          </div>
        </div>
      </section>

      <section className="fs-container pb-20">
        <h2 className="fs-display text-3xl text-forest md:text-4xl">
          Fresh picks
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={String(p._id)} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
