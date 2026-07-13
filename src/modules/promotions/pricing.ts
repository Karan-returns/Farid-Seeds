import { connectMongo } from "@/lib/mongodb";
import { Promotion, GiftCard } from "@/models";
import { computeShipping } from "./pricing-utils";

export * from "./pricing-utils";

export type PricingInput = {
  subtotalPaise: number;
  promoCode?: string | null;
  giftCardCode?: string | null;
  freeShipAbovePaise: number;
};

export type PricingResult = {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  giftCardAppliedPaise: number;
  totalPaise: number;
  promoApplied: string | null;
  errors: string[];
};

export async function calculatePricing(
  input: PricingInput,
): Promise<PricingResult> {
  await connectMongo();
  const errors: string[] = [];
  let discountPaise = 0;
  let promoApplied: string | null = null;
  let freeShipPromo = false;

  if (input.promoCode) {
    const now = new Date();
    const promo = await Promotion.findOne({
      code: input.promoCode.toUpperCase(),
      active: true,
      startsAt: { $lte: now },
      endsAt: { $gte: now },
    }).lean();

    if (!promo) {
      errors.push("Invalid or expired promo code");
    } else if (input.subtotalPaise < promo.minOrderPaise) {
      errors.push(`Minimum order ₹${promo.minOrderPaise / 100} required`);
    } else {
      promoApplied = promo.code;
      if (promo.type === "PERCENT") {
        discountPaise = Math.floor((input.subtotalPaise * promo.value) / 100);
      } else if (promo.type === "FIXED") {
        discountPaise = Math.min(promo.value, input.subtotalPaise);
      } else if (promo.type === "FREE_SHIP") {
        freeShipPromo = true;
      }
    }
  }

  const afterDiscount = Math.max(0, input.subtotalPaise - discountPaise);
  const shippingPaise = computeShipping(
    afterDiscount,
    input.freeShipAbovePaise,
    freeShipPromo,
  );

  let giftCardAppliedPaise = 0;
  if (input.giftCardCode) {
    const card = await GiftCard.findOne({
      code: input.giftCardCode.toUpperCase(),
      status: "ACTIVE",
    }).lean();
    if (!card || card.balancePaise <= 0) {
      errors.push("Invalid gift card");
    } else {
      const payable = afterDiscount + shippingPaise;
      giftCardAppliedPaise = Math.min(card.balancePaise, payable);
    }
  }

  const totalPaise = Math.max(
    0,
    afterDiscount + shippingPaise - giftCardAppliedPaise,
  );

  return {
    subtotalPaise: input.subtotalPaise,
    discountPaise,
    shippingPaise,
    giftCardAppliedPaise,
    totalPaise,
    promoApplied,
    errors,
  };
}
