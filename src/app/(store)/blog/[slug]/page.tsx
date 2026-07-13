import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { connectMongo } from "@/lib/mongodb";
import { Post } from "@/models";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  await connectMongo();
  const post = await Post.findOne({ slug, published: true }).lean();
  if (!post) return { title: "Post" };
  return { title: post.title, description: post.excerpt ?? undefined };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  await connectMongo();
  const post = await Post.findOne({ slug, published: true }).lean();
  if (!post) notFound();

  return (
    <article className="fs-container py-12">
      <h1 className="fs-display max-w-3xl text-4xl text-forest md:text-5xl">
        {post.title}
      </h1>
      {post.coverImage && (
        <div className="relative mt-8 aspect-[21/9] overflow-hidden bg-sand">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>
      )}
      <div className="prose prose-neutral mt-10 max-w-3xl whitespace-pre-wrap text-ink/85 leading-relaxed">
        {post.content}
      </div>
    </article>
  );
}
