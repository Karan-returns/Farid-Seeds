"use client";

import { useRef, useState } from "react";
import Image from "next/image";

type Props = {
  label: string;
  help?: string;
  value?: string | null;
  onChange: (url: string) => void;
};

export function PhotoUploader({ label, help, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Could not upload. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <p className="text-sm font-semibold text-forest">{label}</p>
      {help && <p className="mt-1 text-xs text-muted">{help}</p>}

      <div className="mt-3 flex flex-wrap items-start gap-4">
        <div className="relative h-36 w-36 overflow-hidden border border-dashed border-sand bg-cream">
          {value ? (
            <Image src={value} alt="Upload preview" fill className="object-cover" sizes="144px" />
          ) : (
            <div className="flex h-full items-center justify-center px-3 text-center text-xs text-muted">
              No photo yet
            </div>
          )}
        </div>
        <div className="space-y-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="bg-forest px-4 py-2 text-sm font-semibold text-mist disabled:opacity-60"
          >
            {uploading ? "Uploading…" : value ? "Change photo" : "Choose photo"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="block text-sm text-muted underline"
            >
              Remove photo
            </button>
          )}
          <p className="text-xs text-muted">JPG, PNG, or WEBP · max 5 MB</p>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </div>
  );
}
