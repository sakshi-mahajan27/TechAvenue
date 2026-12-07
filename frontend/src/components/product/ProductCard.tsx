// Product catalogue card showing image, discount badge, rating, INR price, and inline cart quantity controls.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBagShopping } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  addToCart,
  decrementQuantity,
  incrementQuantity,
  selectCartItemQuantity,
} from "../../store/slices/cartSlice";
import { Button } from "../common/Button";
import { QuantityControl } from "../common/QuantityControl";
import { StarRating } from "../common/StarRating";
import { DiscountBadge } from "./DiscountBadge";
import { ProductLink } from "./ProductLink";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();
  // Subscribe to this specific product's cart count so the CTA swaps dynamically to +/- controls
  const cartQuantity = useAppSelector((state) =>
    selectCartItemQuantity(state, product.id)
  );

  return (
    <article className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-3.5 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-primary hover:shadow-md motion-reduce:transform-none sm:p-4">
      <ProductLink
        productId={product.id}
        className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-background p-3">
          <DiscountBadge
            price={product.price}
            originalPrice={product.originalPrice}
            className="pointer-events-none absolute left-2.5 top-2.5 z-10"
          />
          <img
            src={getPrimaryProductImage(product.images)}
            alt={product.name}
            loading="lazy"
            onError={handleProductImageError}
            className="h-full w-full object-contain transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transform-none"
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

          <h3 className="mt-1.5 font-heading text-sm font-semibold text-primary transition-colors duration-150 group-hover:text-brand sm:text-base">
            {product.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-secondary sm:text-sm">
            {product.description}
          </p>
        </div>
      </ProductLink>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-3">
        <StarRating
          rating={product.rating}
          reviewCount={product.reviewCount}
          size="sm"
        />

        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="font-heading text-base font-bold text-primary sm:text-lg">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-secondary line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>

        {cartQuantity > 0 ? (
          <QuantityControl
            value={cartQuantity}
            min={0}
            size="sm"
            fullWidth
            onDecrement={() => dispatch(decrementQuantity(product.id))}
            onIncrement={() => dispatch(incrementQuantity(product.id))}
          />
        ) : (
          <div className="animate-swap-in">
            <Button
              variant="primary"
              size="sm"
              fullWidth
              onClick={() =>
                dispatch(addToCart({ productId: product.id, quantity: 1 }))
              }
              aria-label={`Add ${product.name} to cart`}
            >
              <FontAwesomeIcon icon={faBagShopping} aria-hidden="true" />
              <span>Add to Cart</span>
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
