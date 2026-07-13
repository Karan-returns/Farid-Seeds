"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct, setProductLive } from "@/modules/admin/product-actions";
import { deleteBlog } from "@/modules/admin/blog-actions";

export function ProductRowActions({
  id,
  live,
}: {
  id: string;
  live: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <a
        href={`/admin/products/${id}/edit`}
        className="bg-forest px-3 py-1.5 font-semibold text-mist"
      >
        Edit
      </a>
      <button
        type="button"
        disabled={pending}
        className="border border-sand px-3 py-1.5 font-semibold"
        onClick={() =>
          start(async () => {
            await setProductLive(id, !live);
            router.refresh();
          })
        }
      >
        {live ? "Hide" : "Make live"}
      </button>
      <button
        type="button"
        disabled={pending}
        className="px-3 py-1.5 font-semibold text-red-700"
        onClick={() =>
          start(async () => {
            if (
              !confirm(
                "Remove this product from the shop? You can always add it again later.",
              )
            ) {
              return;
            }
            await deleteProduct(id);
            router.refresh();
          })
        }
      >
        Delete
      </button>
    </div>
  );
}

export function BlogRowActions({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <a
        href={`/admin/blogs/${id}/edit`}
        className="bg-forest px-3 py-1.5 font-semibold text-mist"
      >
        Edit
      </a>
      <button
        type="button"
        disabled={pending}
        className="px-3 py-1.5 font-semibold text-red-700"
        onClick={() =>
          start(async () => {
            if (!confirm("Delete this blog post permanently?")) return;
            await deleteBlog(id);
            router.refresh();
          })
        }
      >
        Delete
      </button>
    </div>
  );
}
