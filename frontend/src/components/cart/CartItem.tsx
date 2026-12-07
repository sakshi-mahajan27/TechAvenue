// Shopping cart item row displaying product thumbnail, unit price, line total, and quantity/remove controls.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { QuantityControl } from "../common/QuantityControl";
import { ProductLink } from "../product/ProductLink";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";

export interface CartItemProps {
  product: Product;
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}

export function CartItem({
  product,
  quantity,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemProps) {
  // Subtotal for this product line item before tax and delivery
  const lineTotal = product.price * quantity;

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-start gap-4 sm:items-center">
        <ProductLink
          productId={product.id}
          className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-background p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:h-24 sm:w-24"
        >
          <img
            src={getPrimaryProductImage(product.images)}
            alt={product.name}
            onError={handleProductImageError}
            className="h-full w-full object-contain"
          />
        </ProductLink>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="font-semibold uppercase tracking-wider text-accent">
              {product.brand}
            </span>
            <span className="text-secondary" aria-hidden="true">
              &middot;
            </span>
            <span className="text-secondary">{product.category}</span>
          </div>

          <ProductLink
            productId={product.id}
            className="mt-1 block font-heading text-base font-semibold text-primary hover:text-brand focus:outline-none focus-visible:underline"
          >
            {product.name}
          </ProductLink>

          <p className="mt-1 text-sm text-secondary">
            Unit Price: {formatCurrency(product.price)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3 sm:flex-nowrap sm:justify-end sm:gap-6 sm:border-t-0 sm:pt-0">
        <QuantityControl
          value={quantity}
          min={0}
          onDecrement={onDecrement}
          onIncrement={onIncrement}
        />

        <div className="min-w-[96px] text-right">
          <p className="text-xs text-secondary">Total</p>
          <p className="font-heading text-base font-bold text-primary">
            {formatCurrency(lineTotal)}
          </p>
        </div>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${product.name} from cart`}
          className="inline-flex items-center justify-center rounded-lg p-2 text-error transition-colors hover:bg-error/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <FontAwesomeIcon
            icon={faTrashCan}
            className="text-lg sm:text-xl"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}
