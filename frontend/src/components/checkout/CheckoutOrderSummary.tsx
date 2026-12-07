// Sticky checkout sidebar rendering verified line items, delivery/tax totals, and step action slot.
import type { ReactNode } from "react";
import {
  DELIVERY_OPTION_META,
  type DeliveryMethod,
  type OrderPricingSummary,
  type Product,
} from "@techavenue/shared";
import type { CartItem } from "@techavenue/shared";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";
import { Loader } from "../common/Loader";
import { ErrorState } from "../common/ErrorState";

export interface ResolvedCheckoutEntry {
  item: CartItem;
  product: Product;
}

export interface CheckoutOrderSummaryProps {
  entries: ResolvedCheckoutEntry[];
  itemCount: number;
  pricing: OrderPricingSummary;
  deliveryMethod: DeliveryMethod;
  isLoadingProducts: boolean;
  productsError: string | null;
  onRetryProducts: () => void;
  actions: ReactNode;
}

export function CheckoutOrderSummary({
  entries,
  itemCount,
  pricing,
  deliveryMethod,
  isLoadingProducts,
  productsError,
  onRetryProducts,
  actions,
}: CheckoutOrderSummaryProps) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-22">
      <h2 className="font-heading text-lg font-bold text-primary">
        Order Summary
      </h2>

      {isLoadingProducts && entries.length === 0 && (
        <div className="mt-4">
          <Loader message="Verifying item prices..." />
        </div>
      )}

      {!isLoadingProducts && productsError && entries.length === 0 && (
        <div className="mt-4">
          <ErrorState
            title="Could not load cart items"
            message={productsError}
            onRetry={onRetryProducts}
          />
        </div>
      )}

      {entries.length > 0 && (
        <ul className="mt-5 divide-y divide-border border-y border-border">
          {entries.map(({ item, product }) => (
            <li
              key={item.productId}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={getPrimaryProductImage(product.images)}
                  alt={product.name}
                  onError={handleProductImageError}
                  className="h-12 w-12 shrink-0 rounded-lg border border-border bg-background object-contain p-1"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary">
                    {product.name}
                  </p>
                  <p className="text-xs text-secondary">
                    Qty: {item.quantity} &times; {formatCurrency(product.price)}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-sm font-semibold text-primary">
                {formatCurrency(product.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-5 space-y-3 border-b border-border pb-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-secondary">
            Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
          </dt>
          <dd className="font-medium text-primary">
            {formatCurrency(pricing.subtotal)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-secondary">Tax (10%)</dt>
          <dd className="font-medium text-primary">
            {formatCurrency(pricing.tax)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-secondary">
            {DELIVERY_OPTION_META[deliveryMethod].label}
          </dt>
          <dd className="font-medium text-primary">
            {pricing.deliveryCharge === 0
              ? "Free"
              : formatCurrency(pricing.deliveryCharge)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <span className="font-heading text-base font-semibold text-primary">
          Total
        </span>
        <span className="font-heading text-xl font-bold text-primary">
          {formatCurrency(pricing.total)}
        </span>
      </div>

      <div className="mt-6 space-y-3">{actions}</div>
    </div>
  );
}
