import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/CatalogPage";

export const metadata: Metadata = { title: "Pots & Planters" };

export default function PotsPage() {
  return (
    <CatalogPage
      title="Pots & Planters"
      type="POT"
      description="Ceramic, metal, and hanging planters to match your space."
    />
  );
}
