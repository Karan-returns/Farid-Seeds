import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listLeads } from "@/modules/garden-services/actions";

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const leads = await listLeads();
  const rows = [
    ["Name", "Phone", "City", "Service", "Status", "Created"].join(","),
    ...leads.map((l) => {
      const city = l.cityId as unknown as { name?: string };
      const service = l.serviceTypeId as unknown as { title?: string };
      return [
        l.name,
        l.phone,
        city?.name ?? "",
        service?.title ?? "",
        l.status,
        (l as { createdAt?: Date }).createdAt
          ? new Date((l as { createdAt?: Date }).createdAt!).toISOString()
          : "",
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",");
    }),
  ].join("\n");

  return new NextResponse(rows, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="leads.csv"',
    },
  });
}
