import { Link } from "react-router-dom";
import type { Product } from "@techavenue/shared";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      to={`/products/${encodeURIComponent(product.id)}`}
      className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:p-4"
    >
      <div>
        <div className="aspect-square w-full overflow-hidden rounded-lg border border-border bg-background p-3">
          <img
            src={getPrimaryProductImage(product.images)}
            alt={product.name}
            loading="lazy"
            onError={handleProductImageError}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-semibold uppercase tracking-wider text-accent">
              {product.brand}
            </span>
            <span className="hidden truncate text-secondary sm:inline">
              {product.category}
            </span>
          </div>

          <h3 className="mt-1.5 font-heading text-sm font-semibold text-primary sm:text-base">
            {product.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-secondary sm:text-sm">
            {product.description}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-t border-border pt-3">
        <span className="font-heading text-base font-bold text-primary sm:text-lg">
          {formatCurrency(product.price)}
        </span>
        {product.originalPrice && product.originalPrice > product.price && (
          <span className="text-xs text-secondary line-through">
            {formatCurrency(product.originalPrice)}
          </span>
        )}
      </div>
    </Link>
  );
}
