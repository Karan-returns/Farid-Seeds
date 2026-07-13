import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/CatalogPage";

export const metadata: Metadata = {
  title: "Plants",
  description: "Shop indoor, flowering, and air-purifying plants at FaridSeeds.",
};

export default function PlantsPage() {
  return (
    <CatalogPage
      title="Plants"
      type="PLANT"
      description="From low-light heroes to statement palms — find your next green companion."
    />
  );
}
