import { listLeads, updateLeadStatus } from "@/modules/garden-services/actions";

export default async function AdminLeadsPage() {
  const leads = await listLeads();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="fs-display text-4xl text-forest">Garden enquiries</h1>
          <p className="mt-2 text-muted">
            People who asked for a call back from the Garden Services page.
          </p>
        </div>
        <a
          href="/api/admin/leads.csv"
          className="text-sm font-semibold text-leaf"
        >
          Export CSV
        </a>
      </div>
      <ul className="mt-8 space-y-4">
        {leads.map(
          (lead: {
            _id: unknown;
            name: string;
            phone: string;
            status: string;
            notes?: string | null;
            cityId?: { name?: string } | string;
            serviceTypeId?: { title?: string } | string;
          }) => {
          const city =
            typeof lead.cityId === "object" ? lead.cityId : undefined;
          const service =
            typeof lead.serviceTypeId === "object"
              ? lead.serviceTypeId
              : undefined;
          return (
            <li key={String(lead._id)} className="border border-sand bg-cream p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{lead.name}</p>
                  <p className="text-sm text-muted">
                    {lead.phone} · {city?.name} · {service?.title}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-moss">
                    {lead.status}
                  </p>
                </div>
                <form
                  action={async (fd) => {
                    "use server";
                    await updateLeadStatus(
                      String(lead._id),
                      String(fd.get("status")) as
                        | "NEW"
                        | "CONTACTED"
                        | "WON"
                        | "LOST",
                      String(fd.get("notes") || "") || undefined,
                    );
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <select
                    name="status"
                    defaultValue={lead.status}
                    className="border border-sand bg-white px-2 py-1 text-sm"
                  >
                    {["NEW", "CONTACTED", "WON", "LOST"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    name="notes"
                    placeholder="Notes"
                    defaultValue={lead.notes ?? ""}
                    className="border border-sand bg-white px-2 py-1 text-sm"
                  />
                  <button
                    type="submit"
                    className="bg-forest px-3 py-1 text-sm text-mist"
                  >
                    Save
                  </button>
                </form>
              </div>
            </li>
          );
        })}
        {leads.length === 0 && (
          <li className="text-muted">No leads yet.</li>
        )}
      </ul>
    </div>
  );
}
