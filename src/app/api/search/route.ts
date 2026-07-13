import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/modules/catalog";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const items = await searchProducts(q, 10);
  return NextResponse.json({
    items: items.map((p) => ({
      slug: p.slug,
      title: p.title,
      image: p.images?.[0]?.url ?? null,
      pricePaise: p.variants?.[0]?.pricePaise ?? 0,
    })),
  });
}
