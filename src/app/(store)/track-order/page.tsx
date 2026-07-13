import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/store/TrackOrderForm";

export const metadata: Metadata = { title: "Track Order" };

export default function TrackOrderPage() {
  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">
        Track Order
      </h1>
      <p className="mt-3 text-muted">
        Enter your order number and phone to see status.
      </p>
      <div className="mt-8 max-w-md">
        <TrackOrderForm />
      </div>
    </div>
  );
}
