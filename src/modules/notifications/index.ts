import { Resend } from "resend";
import { logger } from "@/lib/logger";
import { getAdminEmails, getEnv } from "@/lib/env";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export async function notifyLead(input: {
  name: string;
  phone: string;
  city: string;
  service: string;
}) {
  const resend = getResend();
  const admins = getAdminEmails();
  const text = `New garden services lead\nName: ${input.name}\nPhone: ${input.phone}\nCity: ${input.city}\nService: ${input.service}`;

  if (!resend) {
    logger.info({ msg: "lead.notify.dev", ...input });
    return;
  }

  try {
    await resend.emails.send({
      from: "FaridSeeds <noreply@faridseeds.com>",
      to: admins,
      subject: `New lead: ${input.service} — ${input.city}`,
      text,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send lead email");
  }
}

export async function notifyOrderPaid(input: {
  email?: string | null;
  phone?: string | null;
  orderNumber: string;
  totalPaise: number;
}) {
  const resend = getResend();
  if (!resend || !input.email) {
    logger.info({ msg: "order.notify.dev", ...input });
    return;
  }
  try {
    await resend.emails.send({
      from: "FaridSeeds <noreply@faridseeds.com>",
      to: [input.email],
      subject: `Order confirmed ${input.orderNumber}`,
      text: `Thanks for shopping FaridSeeds!\nOrder ${input.orderNumber}\nTotal: ₹${(input.totalPaise / 100).toFixed(0)}`,
    });
  } catch (err) {
    logger.error({ err }, "Failed to send order email");
  }
}

export async function sendOtpSms(phone: string, otp: string) {
  const key = getEnv().MSG91_AUTH_KEY ?? process.env.MSG91_AUTH_KEY;
  if (!key) {
    logger.info({ msg: "otp.dev", phone, otp });
    return;
  }
  // MSG91 integration stub — wire when keys available
  logger.info({ msg: "otp.msg91.stub", phone });
}
