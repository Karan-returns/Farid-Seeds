import { describe, expect, it } from "vitest";
import {
  applyPercentDiscount,
  availableStock,
  canReserve,
  computeShipping,
} from "../src/modules/promotions/pricing-utils";

describe("pricing helpers", () => {
  it("applies percent discount", () => {
    expect(applyPercentDiscount(100000, 10)).toBe(10000);
  });

  it("computes available stock", () => {
    expect(availableStock(10, 3)).toBe(7);
    expect(availableStock(2, 5)).toBe(0);
  });

  it("checks reservation", () => {
    expect(canReserve(10, 2, 5)).toBe(true);
    expect(canReserve(10, 8, 5)).toBe(false);
  });

  it("computes free shipping threshold", () => {
    expect(computeShipping(50000, 49900, false)).toBe(0);
    expect(computeShipping(20000, 49900, false)).toBe(9900);
    expect(computeShipping(20000, 49900, true)).toBe(0);
  });
});
