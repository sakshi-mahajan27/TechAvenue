import type { DeliveryMethod } from "../types/order.js";

export const TAX_RATE = 0.1;
export const FREE_STANDARD_DELIVERY_THRESHOLD = 5000;
export const DELIVERY_CHARGES: Record<DeliveryMethod, number> = {
  standard: 50,
  express: 150,
};

export const DELIVERY_OPTION_META: Record<
  DeliveryMethod,
  { label: string; estimatedWindow: string; estimatedDays: number }
> = {
  standard: {
    label: "Standard Delivery",
    estimatedWindow: "5-7 days",
    estimatedDays: 6,
  },
  express: {
    label: "Express Delivery",
    estimatedWindow: "2-3 days",
    estimatedDays: 3,
  },
};

export interface OrderPricingSummary {
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  discount: number;
  total: number;
}

/**
 * Calculates 10% tax from subtotal, rounded to the nearest rupee to align with INR currency display.
 */
export function calculateTax(subtotal: number): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0) {
    return 0;
  }
  return Math.round(subtotal * TAX_RATE);
}

/**
 * Calculates delivery charge based on subtotal and delivery method.
 */
export function calculateDeliveryCharge(
  subtotal: number,
  deliveryMethod: DeliveryMethod = "standard"
): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0) {
    return 0;
  }

  if (deliveryMethod === "express") {
    return DELIVERY_CHARGES.express;
  }

  return subtotal >= FREE_STANDARD_DELIVERY_THRESHOLD
    ? 0
    : DELIVERY_CHARGES.standard;
}

/**
 * Computes consistent order totals across cart, checkout, and backend order creation.
 */
export function calculateOrderPricing(
  subtotal: number,
  deliveryMethod: DeliveryMethod = "standard",
  discount = 0
): OrderPricingSummary {
  const safeSubtotal =
    Number.isFinite(subtotal) && subtotal > 0 ? Math.round(subtotal) : 0;
  const tax = calculateTax(safeSubtotal);
  const deliveryCharge = calculateDeliveryCharge(safeSubtotal, deliveryMethod);
  const safeDiscount =
    Number.isFinite(discount) && discount > 0 ? Math.round(discount) : 0;
  const total = Math.max(0, safeSubtotal + tax + deliveryCharge - safeDiscount);

  return {
    subtotal: safeSubtotal,
    tax,
    deliveryCharge,
    discount: safeDiscount,
    total,
  };
}
