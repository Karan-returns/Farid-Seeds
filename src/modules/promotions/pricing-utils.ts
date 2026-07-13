/** Pure helpers for unit tests — no DB imports */

export function applyPercentDiscount(subtotalPaise: number, percent: number) {
  return Math.floor((subtotalPaise * percent) / 100);
}

export function availableStock(quantity: number, reserved: number) {
  return Math.max(0, quantity - reserved);
}

export function canReserve(quantity: number, reserved: number, need: number) {
  return availableStock(quantity, reserved) >= need;
}

export function computeShipping(
  subtotalAfterDiscount: number,
  freeShipAbovePaise: number,
  freeShipPromo: boolean,
): number {
  if (freeShipPromo) return 0;
  if (subtotalAfterDiscount >= freeShipAbovePaise) return 0;
  return 9900;
}
