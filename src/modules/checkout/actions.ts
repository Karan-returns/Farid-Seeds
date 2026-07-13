"use server";

import { createCheckout, verifyAndCapturePayment } from "@/modules/checkout";
import type { CheckoutInput } from "@/modules/checkout";

export async function placeOrderAction(input: CheckoutInput) {
  return createCheckout(input);
}

export async function confirmMockPaymentAction(input: {
  razorpayOrderId: string;
  orderNumber: string;
}) {
  return verifyAndCapturePayment({
    razorpayOrderId: input.razorpayOrderId,
    razorpayPaymentId: `pay_mock_${Date.now()}`,
    razorpaySignature: "mock",
  });
}
