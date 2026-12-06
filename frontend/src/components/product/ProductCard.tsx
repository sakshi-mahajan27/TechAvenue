import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBagShopping, faCheck } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { useAppDispatch } from "../../store/hooks";
import { addToCart } from "../../store/slices/cartSlice";
import { Button } from "../common/Button";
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
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAddToCart = () => {
    dispatch(addToCart({ productId: product.id, quantity: 1 }));
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      timerRef.current = null;
    }, 1400);
  };

  const productHref = `/products/${encodeURIComponent(product.id)}`;

  return (
    <article className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-primary sm:p-4">
      <Link
        to={productHref}
        className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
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

          <h3 className="mt-1.5 font-heading text-sm font-semibold text-primary group-hover:text-brand sm:text-base">
            {product.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-secondary sm:text-sm">
            {product.description}
          </p>
        </div>
      </Link>

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-3">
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

        <Button
          variant={justAdded ? "secondary" : "primary"}
          size="sm"
          fullWidth
          onClick={handleAddToCart}
          aria-label={`Add ${product.name} to cart`}
        >
          <FontAwesomeIcon
            icon={justAdded ? faCheck : faBagShopping}
            aria-hidden="true"
          />
          <span>{justAdded ? "Added" : "Add to Cart"}</span>
        </Button>
      </div>
    </article>
  );
}
