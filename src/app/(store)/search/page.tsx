import type { Metadata } from "next";
import { SearchBox } from "@/components/store/SearchBox";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest">Search</h1>
      <div className="mt-8 max-w-xl">
        <SearchBox />
      </div>
    </div>
  );
}
