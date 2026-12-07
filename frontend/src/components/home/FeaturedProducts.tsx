// Homepage featured showcase rendering up to eight highlighted products with scroll reveal animation.
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { Loader } from "../common/Loader";
import { ErrorState } from "../common/ErrorState";
import { ProductCard } from "../product/ProductCard";
import { useRevealOnScroll } from "../../hooks/useRevealOnScroll";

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
  // Cap the homepage grid to 8 featured items to preserve symmetrical 4-column desktop rows
  const displayProducts = products.slice(0, 8);
  const { ref, isRevealed } = useRevealOnScroll<HTMLElement>();

  return (
    <section
      ref={ref}
      id="featured-products"
      className="border-t border-border bg-surface/50"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div
          className={[
            "flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end",
            isRevealed ? "animate-home-reveal" : "opacity-0 translate-y-4",
          ].join(" ")}
        >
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
            {displayProducts.map((product, index) => (
              <div
                key={product.id}
                style={
                  isRevealed ? { animationDelay: `${index * 220}ms` } : undefined
                }
                className={[
                  "h-full",
                  isRevealed ? "animate-home-reveal" : "opacity-0 translate-y-4",
                ].join(" ")}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
