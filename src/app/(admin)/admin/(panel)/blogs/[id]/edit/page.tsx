import { notFound } from "next/navigation";
import Link from "next/link";
import { getAdminPost } from "@/modules/admin/blog-actions";
import { BlogForm } from "@/components/admin/BlogForm";
import { AdminPageHeader } from "@/components/admin/AdminUI";

type Props = { params: Promise<{ id: string }> };

export default async function EditBlogPage({ params }: Props) {
  const { id } = await params;
  const post = await getAdminPost(id);
  if (!post) notFound();

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/blogs" className="text-sm text-leaf">
          ← Back to blog posts
        </Link>
      </div>
      <AdminPageHeader
        title="Edit blog post"
        subtitle={`Editing “${post.title}”`}
      />
      <div className="mt-8">
        <BlogForm
          initial={{
            id: String(post._id),
            title: post.title,
            excerpt: post.excerpt ?? "",
            content: post.content,
            coverImage: post.coverImage ?? "",
            tags: (post.tags ?? []).join(", "),
            published: post.published,
          }}
        />
      </div>
    </div>
  );
}
