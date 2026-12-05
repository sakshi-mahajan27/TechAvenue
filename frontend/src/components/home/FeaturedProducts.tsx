import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";
import { Loader } from "../common/Loader";
import { ErrorState } from "../common/ErrorState";

export interface FeaturedProductsProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function FeaturedProducts({
  products,
  isLoading,
  error,
  onRetry,
}: FeaturedProductsProps) {
  const displayProducts = products.slice(0, 8);

  return (
    <section
      id="featured-products"
      className="border-t border-border bg-surface/50"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Curated Selection
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              Featured Electronics
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            <span>Explore full catalogue</span>
            <FontAwesomeIcon icon={faArrowRight} className="text-xs" aria-hidden="true" />
          </Link>
        </div>

        {isLoading && <Loader message="Loading featured products..." />}

        {!isLoading && error && (
          <div className="mt-8">
            <ErrorState
              title="Could not load featured products"
              message={error}
              onRetry={onRetry}
            />
          </div>
        )}

        {!isLoading && !error && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayProducts.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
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

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold uppercase tracking-wider text-accent">
                        {product.brand}
                      </span>
                      <span className="truncate text-secondary">
                        {product.category}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-heading text-base font-semibold text-primary">
                      {product.name}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-secondary">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline gap-2.5 border-t border-border pt-3">
                  <span className="font-heading text-lg font-bold text-primary">
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice &&
                    product.originalPrice > product.price && (
                      <span className="text-xs text-secondary line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
