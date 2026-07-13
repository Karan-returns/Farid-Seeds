import type { Metadata } from "next";
import { CatalogPage } from "@/components/store/CatalogPage";

export const metadata: Metadata = {
  title: "Seeds",
  description: "Vegetable, flower, and herb seeds with high germination rates.",
};

export default function SeedsPage() {
  return (
    <CatalogPage
      title="Seeds"
      type="SEED"
      description="Grow from the ground up with FaridSeeds packets."
    />
  );
}
