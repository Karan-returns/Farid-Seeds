"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { placeOrderAction, confirmMockPaymentAction } from "@/modules/checkout/actions";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function CheckoutForm({
  userId,
  defaultName,
  defaultEmail,
  defaultPhone,
  promoCode,
}: {
  userId?: string;
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
  promoCode?: string | null;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          setError(null);
          const res = await placeOrderAction({
            name: String(fd.get("name")),
            email: String(fd.get("email") || ""),
            phone: String(fd.get("phone")),
            line1: String(fd.get("line1")),
            line2: String(fd.get("line2") || ""),
            city: String(fd.get("city")),
            state: String(fd.get("state")),
            pincode: String(fd.get("pincode")),
            promoCode: promoCode ?? undefined,
            giftCardCode: String(fd.get("giftCard") || "") || undefined,
            userId,
          });

          if (!res.ok) {
            setError(res.error);
            return;
          }

          if (res.paid) {
            router.push(`/account/orders/${res.orderNumber}`);
            return;
          }

          if (res.mock) {
            const confirmed = await confirmMockPaymentAction({
              razorpayOrderId: res.razorpayOrderId!,
              orderNumber: res.orderNumber,
            });
            if (confirmed.ok) {
              router.push(`/account/orders/${res.orderNumber}?paid=1`);
            } else {
              setError(confirmed.error ?? "Payment failed");
            }
            return;
          }

          // Load Razorpay checkout script
          await loadRazorpay();
          if (!window.Razorpay) {
            setError("Unable to load Razorpay");
            return;
          }
          const rzp = new window.Razorpay({
            key: res.keyId,
            amount: res.amountPaise,
            currency: "INR",
            name: "FaridSeeds",
            description: res.orderNumber,
            order_id: res.razorpayOrderId,
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const verify = await fetch("/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(response),
              });
              const data = await verify.json();
              if (data.ok) {
                router.push(`/account/orders/${data.orderNumber}?paid=1`);
              } else {
                setError(data.error ?? "Verification failed");
              }
            },
            prefill: {
              name: String(fd.get("name")),
              email: String(fd.get("email") || ""),
              contact: String(fd.get("phone")),
            },
          });
          rzp.open();
        });
      }}
    >
      {(
        [
          ["name", "Full name", defaultName, true],
          ["email", "Email", defaultEmail, false],
          ["phone", "Phone", defaultPhone, true],
          ["line1", "Address line 1", "", true],
          ["line2", "Address line 2", "", false],
          ["city", "City", "", true],
          ["state", "State", "", true],
          ["pincode", "PIN code", "", true],
          ["giftCard", "Gift card (optional)", "", false],
        ] as const
      ).map(([name, label, def, required]) => (
        <label key={name} className="block text-sm">
          <span className="text-muted">{label}</span>
          <input
            name={name}
            defaultValue={def}
            required={required}
            className="mt-1 w-full border border-sand bg-cream px-3 py-2 outline-none focus:border-leaf"
          />
        </label>
      ))}
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-forest py-3 text-sm font-semibold text-mist disabled:opacity-60"
      >
        {pending ? "Placing order…" : "Pay with Razorpay"}
      </button>
      <p className="text-xs text-muted">
        Test mode uses a mock payment when Razorpay keys are placeholders.
      </p>
    </form>
  );
}

function loadRazorpay() {
  return new Promise<void>((resolve) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    document.body.appendChild(script);
  });
}
