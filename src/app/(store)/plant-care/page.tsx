import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/CatalogPage";

export const metadata: Metadata = { title: "Plant Care" };

export default function PlantCarePage() {
  return (
    <CatalogPage
      title="Plant Care"
      type="CARE"
      description="Potting mixes, fertilizers, tools, and everything your plants need."
    />
  );
}
