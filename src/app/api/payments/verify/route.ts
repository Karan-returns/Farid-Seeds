import { NextRequest, NextResponse } from "next/server";
import { verifyAndCapturePayment } from "@/modules/checkout";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await verifyAndCapturePayment({
    razorpayOrderId: body.razorpay_order_id,
    razorpayPaymentId: body.razorpay_payment_id,
    razorpaySignature: body.razorpay_signature,
  });
  return NextResponse.json(result);
}
