import { NextRequest, NextResponse } from "next/server";
import { handleRazorpayWebhook } from "@/modules/checkout";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  const result = await handleRazorpayWebhook(rawBody, signature);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
