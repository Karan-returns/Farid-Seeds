import Link from "next/link";
import Image from "next/image";
import { connectMongo } from "@/lib/mongodb";
import { Post } from "@/models";
import { AdminPageHeader, StatusBanner } from "@/components/admin/AdminUI";
import { BlogRowActions } from "@/components/admin/RowActions";

type Props = { searchParams: Promise<{ saved?: string }> };

export default async function AdminBlogsPage({ searchParams }: Props) {
  const { saved } = await searchParams;
  await connectMongo();
  const posts = await Post.find().sort({ updatedAt: -1 }).lean();

  return (
    <div>
      <AdminPageHeader
        title="Blog posts"
        subtitle="Write care guides and stories. Publish when you are ready for customers to read them."
        action={
          <Link
            href="/admin/blogs/new"
            className="bg-forest px-5 py-3 text-sm font-semibold text-mist"
          >
            + Write a post
          </Link>
        }
      />

      {saved && (
        <div className="mt-6">
          <StatusBanner kind="ok">Blog post saved.</StatusBanner>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {posts.map((p) => (
          <article
            key={String(p._id)}
            className="flex flex-col gap-4 border border-sand bg-cream p-4 sm:flex-row sm:items-center"
          >
            <div className="relative h-20 w-28 shrink-0 overflow-hidden bg-sand">
              {p.coverImage ? (
                <Image
                  src={p.coverImage}
                  alt={p.title}
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-muted">
                  No cover
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-forest">{p.title}</p>
              <p className="mt-1 text-sm text-muted">
                {p.published ? "Published on website" : "Draft (hidden)"}
                {p.excerpt ? ` · ${p.excerpt.slice(0, 80)}` : ""}
              </p>
            </div>
            <BlogRowActions id={String(p._id)} />
          </article>
        ))}
        {posts.length === 0 && (
          <p className="border border-dashed border-sand p-8 text-center text-muted">
            No blog posts yet. Click “Write a post” to start.
          </p>
        )}
      </div>
    </div>
  );
}
