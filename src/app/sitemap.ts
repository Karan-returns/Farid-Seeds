import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const routes = [
    "",
    "/plants",
    "/seeds",
    "/pots",
    "/plant-care",
    "/garden-services",
    "/blog",
    "/offers",
    "/gift-cards",
    "/locate-store",
    "/track-order",
    "/subscriptions",
    "/search",
  ];
  return routes.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: path === "" || path === "/garden-services" ? 1 : 0.7,
  }));
}
