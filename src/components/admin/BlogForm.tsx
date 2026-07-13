"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader } from "@/components/admin/PhotoUploader";
import { Field, inputClass, StatusBanner } from "@/components/admin/AdminUI";
import { saveBlog } from "@/modules/admin/blog-actions";

type Initial = {
  id?: string;
  title?: string;
  excerpt?: string;
  content?: string;
  coverImage?: string | null;
  tags?: string;
  published?: boolean;
};

export function BlogForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [published, setPublished] = useState(Boolean(initial?.published));
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="mx-auto max-w-2xl space-y-6 border border-sand bg-cream p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          setError(null);
          const res = await saveBlog(initial?.id ?? null, {
            title: String(fd.get("title") ?? ""),
            excerpt: String(fd.get("excerpt") ?? ""),
            content: String(fd.get("content") ?? ""),
            coverImage: coverImage || null,
            tags: String(fd.get("tags") ?? ""),
            published,
          });
          if (!res.ok) {
            setError(res.error);
            return;
          }
          router.push("/admin/blogs?saved=1");
          router.refresh();
        });
      }}
    >
      <p className="bg-mist/70 px-3 py-2 text-sm text-forest">
        Write like you are talking to a customer. Use simple language.
      </p>
      {error && <StatusBanner kind="err">{error}</StatusBanner>}

      <Field label="Blog title">
        <input
          name="title"
          required
          defaultValue={initial?.title}
          placeholder="e.g. Balcony Gardening Basics"
          className={inputClass}
        />
      </Field>

      <Field
        label="Short summary"
        help="Shown on the blog list page (1–2 lines)."
      >
        <textarea
          name="excerpt"
          rows={2}
          defaultValue={initial?.excerpt}
          className={inputClass}
        />
      </Field>

      <Field
        label="Full article"
        help="You can use simple headings with ## and blank lines between paragraphs."
      >
        <textarea
          name="content"
          rows={12}
          required
          defaultValue={initial?.content}
          placeholder={"## Getting started\n\nChoose pots with drainage..."}
          className={inputClass}
        />
      </Field>

      <PhotoUploader
        label="Cover photo"
        help="Optional. A nice wide photo works best."
        value={coverImage}
        onChange={setCoverImage}
      />

      <Field label="Tags" help="Comma-separated, e.g. beginner, balcony">
        <input
          name="tags"
          defaultValue={initial?.tags}
          className={inputClass}
        />
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
        />
        Publish on website (uncheck to keep as draft)
      </label>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="bg-forest px-6 py-3 text-sm font-semibold text-mist disabled:opacity-60"
        >
          {pending ? "Saving…" : initial?.id ? "Save changes" : "Add blog post"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/blogs")}
          className="border border-sand px-6 py-3 text-sm font-semibold text-muted"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
