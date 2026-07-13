"use client";

import { useState, useTransition } from "react";
import { createLead } from "@/modules/garden-services/actions";

export function LeadForm({
  cities,
  services,
}: {
  cities: Array<{ id: string; name: string }>;
  services: Array<{ id: string; title: string }>;
}) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4 border border-sand bg-white/70 p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          setStatus("idle");
          setError(null);
          const res = await createLead({
            name: String(fd.get("name")),
            phone: String(fd.get("phone")),
            cityId: String(fd.get("cityId")),
            serviceTypeId: String(fd.get("serviceTypeId")),
          });
          if (res.ok) {
            setStatus("ok");
            e.currentTarget.reset();
          } else {
            setStatus("err");
            setError(res.error);
          }
        });
      }}
    >
      <label className="block text-sm">
        <span className="text-muted">Name</span>
        <input
          name="name"
          required
          className="mt-1 w-full border border-sand bg-cream px-3 py-2 outline-none focus:border-leaf"
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Contact Number</span>
        <input
          name="phone"
          required
          pattern="[6-9][0-9]{9}"
          placeholder="10-digit mobile"
          className="mt-1 w-full border border-sand bg-cream px-3 py-2 outline-none focus:border-leaf"
        />
      </label>
      <label className="block text-sm">
        <span className="text-muted">Location</span>
        <select
          name="cityId"
          required
          className="mt-1 w-full border border-sand bg-cream px-3 py-2 outline-none focus:border-leaf"
          defaultValue=""
        >
          <option value="" disabled>
            Select Location
          </option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-muted">Service Type</span>
        <select
          name="serviceTypeId"
          required
          className="mt-1 w-full border border-sand bg-cream px-3 py-2 outline-none focus:border-leaf"
          defaultValue=""
        >
          <option value="" disabled>
            Select Service
          </option>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-forest py-3 text-sm font-semibold text-mist disabled:opacity-60"
      >
        {pending ? "Sending…" : "Get a Call Back"}
      </button>
      {status === "ok" && (
        <p className="text-sm text-leaf">
          Thank you! Your message has been sent successfully.
        </p>
      )}
      {status === "err" && (
        <p className="text-sm text-red-700">
          {error ?? "Sorry, there was an error submitting your form."}
        </p>
      )}
    </form>
  );
}
