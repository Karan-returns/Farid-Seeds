import Link from "next/link";
import { BlogForm } from "@/components/admin/BlogForm";
import { AdminPageHeader } from "@/components/admin/AdminUI";

export default function NewBlogPage() {
  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/blogs" className="text-sm text-leaf">
          ← Back to blog posts
        </Link>
      </div>
      <AdminPageHeader
        title="Write a blog post"
        subtitle="Share tips your customers will love."
      />
      <div className="mt-8">
        <BlogForm />
      </div>
    </div>
  );
}
