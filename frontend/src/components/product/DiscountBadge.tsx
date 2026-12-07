// Percentage savings pill rendered only when originalPrice exceeds current selling price.
import { calculateDiscountPercentage } from "@techavenue/shared";

export interface DiscountBadgeProps {
  price: number;
  originalPrice?: number;
  className?: string;
}

export function DiscountBadge({
  price,
  originalPrice,
  className = "",
}: DiscountBadgeProps) {
  const discountPercentage = calculateDiscountPercentage(price, originalPrice);

  if (discountPercentage <= 0) {
    return null;
  }

  return (
    <span
      className={`inline-flex items-center rounded-md bg-[#9F1239] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-xs ${className}`.trim()}
    >
      {discountPercentage}% OFF
    </span>
  );
}
