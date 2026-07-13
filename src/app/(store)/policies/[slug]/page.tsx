import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

const policies: Record<string, { title: string; body: string }> = {
  shipping: {
    title: "Shipping Policy",
    body: `We ship plants and hardgoods across India. Orders above ₹499 qualify for free delivery. Plants are packed with care and typically delivered in 2–5 business days depending on your city.`,
  },
  privacy: {
    title: "Privacy Policy",
    body: `FaridSeeds collects contact and order information to fulfil purchases and garden-service leads. We do not sell your data. Payment details are processed by Razorpay.`,
  },
  terms: {
    title: "Terms & Conditions",
    body: `By using FaridSeeds you agree to our product availability, pricing in INR, and service city limitations for garden maintenance. All sales are subject to stock.`,
  },
  guarantee: {
    title: "30-Day Plant Guarantee",
    body: `If your plant arrives damaged or declines within 30 days under normal care, contact support with photos and your order number for a replacement or store credit.`,
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: policies[slug]?.title ?? "Policy" };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = policies[slug];
  if (!policy) {
    return (
      <div className="fs-container py-12">
        <h1 className="fs-display text-4xl text-forest">Policy not found</h1>
      </div>
    );
  }
  return (
    <div className="fs-container py-12">
      <h1 className="fs-display text-4xl text-forest md:text-5xl">
        {policy.title}
      </h1>
      <p className="mt-6 max-w-2xl text-muted leading-relaxed">{policy.body}</p>
    </div>
  );
}
