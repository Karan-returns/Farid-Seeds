"use client";

import { useState, useTransition } from "react";
import { joinSubscriptionWaitlist } from "@/modules/subscriptions/actions";

export function SubscriptionWaitlist() {
  const [pending, start] = useTransition();
  const [ok, setOk] = useState(false);

  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          await joinSubscriptionWaitlist(String(fd.get("email")));
          setOk(true);
        });
      }}
    >
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        className="flex-1 border border-sand bg-cream px-3 py-2"
      />
      <button
        type="submit"
        disabled={pending}
        className="bg-forest px-4 text-sm font-semibold text-mist"
      >
        Join
      </button>
      {ok && (
        <p className="basis-full text-sm text-leaf">You&apos;re on the list.</p>
      )}
    </form>
  );
}
