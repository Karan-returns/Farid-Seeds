import type { Metadata } from "next";
import { GiftCardForm } from "@/components/store/GiftCardForm";

export const metadata: Metadata = { title: "Gift Cards" };

export default function GiftCardsPage() {
  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">Gift Cards</h1>
      <p className="mt-3 max-w-xl text-muted">
        Give the joy of growing. Purchase a FaridSeeds gift card and we&apos;ll
        email the code to your recipient.
      </p>
      <div className="mt-10 max-w-md">
        <GiftCardForm />
      </div>
      <p className="mt-8 text-sm text-muted">
        Demo redeem code at checkout: <strong>GIFT500</strong>
      </p>
    </div>
  );
}
