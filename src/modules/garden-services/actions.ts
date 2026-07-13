"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { connectMongo } from "@/lib/mongodb";
import { redisIncr } from "@/lib/redis";
import {
  Lead,
  City,
  ServiceType,
  Faq,
  Testimonial,
  ClientLogo,
  Project,
} from "@/models";
import { notifyLead } from "@/modules/notifications";

const leadSchema = z.object({
  name: z.string().min(2).max(80),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile"),
  cityId: z.string().min(1),
  serviceTypeId: z.string().min(1),
});

export async function createLead(raw: z.infer<typeof leadSchema>) {
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown";
  const count = await redisIncr(`lead:${ip}`, 60 * 60);
  if (count > 5) {
    return {
      ok: false as const,
      error: "Too many requests. Please try again later.",
    };
  }

  await connectMongo();
  const [city, service] = await Promise.all([
    City.findById(parsed.data.cityId),
    ServiceType.findById(parsed.data.serviceTypeId),
  ]);
  if (!city?.serviceEnabled) {
    return { ok: false as const, error: "Service not available in this city" };
  }
  if (!service?.active) {
    return { ok: false as const, error: "Invalid service type" };
  }

  const lead = await Lead.create({
    name: parsed.data.name,
    phone: parsed.data.phone,
    cityId: city._id,
    serviceTypeId: service._id,
    status: "NEW",
    source: "garden-services",
  });

  await notifyLead({
    name: lead.name,
    phone: lead.phone,
    city: city.name,
    service: service.title,
  });

  return { ok: true as const, id: String(lead._id) };
}

export async function getGardenServicesData() {
  await connectMongo();
  const [services, cities, faqs, testimonials, clients, projects] =
    await Promise.all([
      ServiceType.find({ active: true }).sort({ sortOrder: 1 }).lean(),
      City.find({ serviceEnabled: true }).sort({ name: 1 }).lean(),
      Faq.find({ page: "garden-services", active: true })
        .sort({ sortOrder: 1 })
        .lean(),
      Testimonial.find({ active: true }).sort({ sortOrder: 1 }).lean(),
      ClientLogo.find({ active: true }).sort({ sortOrder: 1 }).lean(),
      Project.find({ active: true }).sort({ sortOrder: 1 }).lean(),
    ]);

  return { services, cities, faqs, testimonials, clients, projects };
}

export async function updateLeadStatus(
  leadId: string,
  status: "NEW" | "CONTACTED" | "WON" | "LOST",
  notes?: string,
) {
  await connectMongo();
  await Lead.findByIdAndUpdate(leadId, {
    status,
    ...(notes != null ? { notes } : {}),
  });
  return { ok: true as const };
}

export async function listLeads() {
  await connectMongo();
  return Lead.find()
    .populate("cityId", "name")
    .populate("serviceTypeId", "title")
    .sort({ createdAt: -1 })
    .lean();
}
