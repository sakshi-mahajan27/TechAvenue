/**
 * Dynamically calculates the integer discount percentage from selling price and original price.
 * Returns 0 when no valid discount applies.
 */
export function calculateDiscountPercentage(
  price: number,
  originalPrice?: number
): number {
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    originalPrice === undefined ||
    !Number.isFinite(originalPrice) ||
    originalPrice <= 0 ||
    originalPrice <= price
  ) {
    return 0;
  }

  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
