import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faLock } from "@fortawesome/free-solid-svg-icons";
import { Button } from "../common/Button";
import { formatCurrency } from "../../utils/formatCurrency";

export interface CartSummaryProps {
  itemCount: number;
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  total: number;
  isAuthenticated: boolean;
  isResolving?: boolean;
  onCheckout: () => void;
}

export function CartSummary({
  itemCount,
  subtotal,
  tax,
  deliveryCharge,
  total,
  isAuthenticated,
  isResolving = false,
  onCheckout,
}: CartSummaryProps) {
  const isCheckoutDisabled = itemCount === 0 || isResolving;

  return (
    <aside className="rounded-xl border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-6">
      <h2 className="font-heading text-lg font-bold text-primary">
        Order Summary
      </h2>

      <dl className="mt-5 space-y-3 border-b border-border pb-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-secondary">
            Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
          </dt>
          <dd className="font-medium text-primary">
            {formatCurrency(subtotal)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-secondary">Tax (10%)</dt>
          <dd className="font-medium text-primary">{formatCurrency(tax)}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-secondary">Delivery (Standard)</dt>
          <dd className="font-medium text-primary">
            {deliveryCharge === 0 ? "Free" : formatCurrency(deliveryCharge)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <span className="font-heading text-base font-semibold text-primary">
          Total
        </span>
        <span className="font-heading text-xl font-bold text-primary">
          {formatCurrency(total)}
        </span>
      </div>

      <div className="mt-6 space-y-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={isCheckoutDisabled}
          onClick={onCheckout}
        >
          <span>Proceed to Checkout</span>
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </Button>

        {!isAuthenticated && itemCount > 0 && (
          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-secondary">
            <FontAwesomeIcon icon={faLock} aria-hidden="true" />
            <span>Sign in required at checkout. Your cart stays saved.</span>
          </p>
        )}

        <Link
          to="/shop"
          className="inline-flex w-full items-center justify-center rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          Continue Shopping
        </Link>
      </div>
    </aside>
  );
}
