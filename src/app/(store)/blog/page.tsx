import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connectMongo } from "@/lib/mongodb";
import { Post } from "@/models";

export const metadata: Metadata = {
  title: "Blog",
  description: "Plant care guides and gardening tips from FaridSeeds.",
};

export default async function BlogPage() {
  await connectMongo();
  const posts = await Post.find({ published: true })
    .sort({ publishedAt: -1 })
    .lean();

  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">Blog</h1>
      <p className="mt-3 text-muted">Care guides and green living ideas.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {posts.map((p) => (
          <Link key={String(p._id)} href={`/blog/${p.slug}`} className="group">
            <div className="relative aspect-[16/10] overflow-hidden bg-sand">
              {p.coverImage && (
                <Image
                  src={p.coverImage}
                  alt={p.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="50vw"
                />
              )}
            </div>
            <h2 className="mt-4 text-xl font-semibold text-forest group-hover:text-leaf">
              {p.title}
            </h2>
            <p className="mt-2 text-sm text-muted">{p.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
