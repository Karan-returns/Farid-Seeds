"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Types } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { Post } from "@/models";
import { slugify } from "@/lib/utils";

const blogSchema = z.object({
  title: z.string().min(3, "Please enter a title"),
  excerpt: z.string().default(""),
  content: z.string().min(10, "Please write a bit more content"),
  coverImage: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  published: z.boolean().optional(),
});

async function ensureAdmin() {
  const session = await requireAdmin();
  if (!session) return null;
  return session;
}

function uniqueSlug(base: string) {
  return `${slugify(base)}-${Date.now().toString(36).slice(-4)}`;
}

export async function getAdminPost(id: string) {
  const session = await ensureAdmin();
  if (!session) return null;
  await connectMongo();
  if (!Types.ObjectId.isValid(id)) return null;
  return Post.findById(id).lean();
}

export async function saveBlog(id: string | null, raw: z.infer<typeof blogSchema>) {
  const session = await ensureAdmin();
  if (!session) {
    return { ok: false as const, error: "Please sign in as admin first" };
  }
  const parsed = blogSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Please check the form",
    };
  }
  const data = parsed.data;
  await connectMongo();

  const tags = (data.tags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const payload = {
    title: data.title,
    excerpt: data.excerpt,
    content: data.content,
    coverImage: data.coverImage || undefined,
    tags,
    published: Boolean(data.published),
    publishedAt: data.published ? new Date() : undefined,
  };

  if (id) {
    const existing = await Post.findById(id);
    if (!existing) return { ok: false as const, error: "Blog post not found" };
    if (data.published && !existing.publishedAt) {
      existing.publishedAt = new Date();
    }
    if (!data.published) {
      existing.published = false;
    }
    existing.title = payload.title;
    existing.excerpt = payload.excerpt;
    existing.content = payload.content;
    existing.coverImage = payload.coverImage;
    existing.tags = tags;
    existing.published = payload.published;
    await existing.save();
    revalidatePath("/admin/blogs");
    revalidatePath("/blog");
    revalidatePath(`/blog/${existing.slug}`);
    return { ok: true as const, id: String(existing._id) };
  }

  const post = await Post.create({
    ...payload,
    slug: uniqueSlug(data.title),
  });
  revalidatePath("/admin/blogs");
  revalidatePath("/blog");
  return { ok: true as const, id: String(post._id) };
}

export async function deleteBlog(id: string) {
  const session = await ensureAdmin();
  if (!session) return { ok: false as const };
  await connectMongo();
  await Post.findByIdAndDelete(id);
  revalidatePath("/admin/blogs");
  revalidatePath("/blog");
  return { ok: true as const };
}
