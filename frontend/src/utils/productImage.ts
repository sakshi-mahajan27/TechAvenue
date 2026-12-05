import type { SyntheticEvent } from "react";

export const FALLBACK_PRODUCT_IMAGE = "/images/fallback_image.jpg";

export function getPrimaryProductImage(images?: readonly string[]): string {
  const first = images?.[0];
  return first && first.trim().length > 0 ? first : FALLBACK_PRODUCT_IMAGE;
}

export function handleProductImageError(
  event: SyntheticEvent<HTMLImageElement>
): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === "true") {
    return;
  }
  img.dataset.fallbackApplied = "true";
  img.src = FALLBACK_PRODUCT_IMAGE;
}
