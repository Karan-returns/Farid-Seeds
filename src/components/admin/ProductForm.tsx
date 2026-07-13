"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader } from "@/components/admin/PhotoUploader";
import { Field, inputClass, StatusBanner } from "@/components/admin/AdminUI";
import { saveProduct } from "@/modules/admin/product-actions";

type Category = { id: string; name: string; type: string };

type Initial = {
  id?: string;
  title?: string;
  description?: string;
  categoryId?: string;
  priceRupees?: number;
  compareAtRupees?: number | null;
  stock?: number;
  status?: "DRAFT" | "ACTIVE" | "ARCHIVED";
  imageUrl?: string | null;
  tags?: string;
  light?: string;
  water?: string;
  petFriendly?: "yes" | "no" | "";
  maintenance?: string;
  featured?: boolean;
  bestseller?: boolean;
};

export function ProductForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: Initial;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [bestseller, setBestseller] = useState(Boolean(initial?.bestseller));
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  return (
    <form
      className="mx-auto max-w-2xl space-y-6 border border-sand bg-cream p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          setError(null);
          setOk(false);
          const res = await saveProduct(initial?.id ?? null, {
            title: String(fd.get("title") ?? ""),
            description: String(fd.get("description") ?? ""),
            categoryId: String(fd.get("categoryId") ?? ""),
            priceRupees: Number(fd.get("priceRupees")),
            compareAtRupees: fd.get("compareAtRupees")
              ? Number(fd.get("compareAtRupees"))
              : null,
            stock: Number(fd.get("stock")),
            status: String(fd.get("status")) as "DRAFT" | "ACTIVE" | "ARCHIVED",
            imageUrl: imageUrl || null,
            tags: String(fd.get("tags") ?? ""),
            light: String(fd.get("light") ?? ""),
            water: String(fd.get("water") ?? ""),
            petFriendly: String(fd.get("petFriendly") ?? "") as
              | "yes"
              | "no"
              | "",
            maintenance: String(fd.get("maintenance") ?? ""),
            featured,
            bestseller,
          });
          if (!res.ok) {
            setError(res.error);
            return;
          }
          setOk(true);
          router.push("/admin/products?saved=1");
          router.refresh();
        });
      }}
    >
      <p className="rounded-none bg-mist/70 px-3 py-2 text-sm text-forest">
        Tip: Fill the name, price, and photo first. You can always edit later.
      </p>

      {error && <StatusBanner kind="err">{error}</StatusBanner>}
      {ok && (
        <StatusBanner kind="ok">Saved! Taking you back to products…</StatusBanner>
      )}

      <Field label="Product name" help="What customers will see on the shop.">
        <input
          name="title"
          required
          defaultValue={initial?.title}
          placeholder="e.g. Money Plant"
          className={inputClass}
        />
      </Field>

      <Field
        label="Short description"
        help="A few friendly sentences about the product."
      >
        <textarea
          name="description"
          rows={4}
          defaultValue={initial?.description}
          placeholder="Easy to grow, perfect for living rooms…"
          className={inputClass}
        />
      </Field>

      <Field label="Category" help="Pick where this belongs in the shop.">
        <select
          name="categoryId"
          required
          defaultValue={initial?.categoryId ?? ""}
          className={inputClass}
        >
          <option value="" disabled>
            Choose a category
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.type})
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Selling price (₹)" help="Amount customers pay.">
          <input
            name="priceRupees"
            type="number"
            min={1}
            step={1}
            required
            defaultValue={initial?.priceRupees ?? 299}
            className={inputClass}
          />
        </Field>
        <Field
          label="Old price (₹) — optional"
          help="Show a crossed-out price for discounts."
        >
          <input
            name="compareAtRupees"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.compareAtRupees ?? ""}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Stock quantity" help="How many pieces you have.">
          <input
            name="stock"
            type="number"
            min={0}
            step={1}
            required
            defaultValue={initial?.stock ?? 10}
            className={inputClass}
          />
        </Field>
        <Field
          label="Visibility"
          help="“Live on website” means customers can buy it."
        >
          <select
            name="status"
            defaultValue={initial?.status ?? "ACTIVE"}
            className={inputClass}
          >
            <option value="ACTIVE">Live on website</option>
            <option value="DRAFT">Hidden (draft)</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </div>

      <PhotoUploader
        label="Product photo"
        help="Upload a clear photo of the product."
        value={imageUrl}
        onChange={setImageUrl}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Light needs (optional)">
          <input
            name="light"
            defaultValue={initial?.light}
            placeholder="e.g. Indirect"
            className={inputClass}
          />
        </Field>
        <Field label="Watering (optional)">
          <input
            name="water"
            defaultValue={initial?.water}
            placeholder="e.g. Weekly"
            className={inputClass}
          />
        </Field>
        <Field label="Maintenance (optional)">
          <input
            name="maintenance"
            defaultValue={initial?.maintenance}
            placeholder="e.g. Low"
            className={inputClass}
          />
        </Field>
        <Field label="Pet friendly?">
          <select
            name="petFriendly"
            defaultValue={initial?.petFriendly ?? ""}
            className={inputClass}
          >
            <option value="">Not sure</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </Field>
      </div>

      <Field
        label="Search tags"
        help="Comma-separated words to help people find this (e.g. indoor, balcony)."
      >
        <input
          name="tags"
          defaultValue={initial?.tags}
          placeholder="indoor, air-purifying"
          className={inputClass}
        />
      </Field>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          Show in “Fresh picks”
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={bestseller}
            onChange={(e) => setBestseller(e.target.checked)}
          />
          Mark as bestseller
        </label>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="bg-forest px-6 py-3 text-sm font-semibold text-mist disabled:opacity-60"
        >
          {pending ? "Saving…" : initial?.id ? "Save changes" : "Add product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="border border-sand px-6 py-3 text-sm font-semibold text-muted"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
