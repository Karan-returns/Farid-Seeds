import type { Metadata } from "next";
import { SubscriptionWaitlist } from "@/components/store/SubscriptionWaitlist";

export const metadata: Metadata = { title: "Subscriptions" };

export default function SubscriptionsPage() {
  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">
        Plant Parent Subscriptions
      </h1>
      <p className="mt-3 max-w-xl text-muted">
        Monthly plant care kits and curated drops are coming soon. Join the
        waitlist and we&apos;ll notify you first.
      </p>
      <div className="mt-8 max-w-md">
        <SubscriptionWaitlist />
      </div>
    </div>
  );
}
