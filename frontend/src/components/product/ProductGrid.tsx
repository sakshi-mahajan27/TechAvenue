// Responsive shop product grid handling loading spinner, error retry, empty results, and staggered card reveal.
import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { ErrorState } from "../common/ErrorState";
import { Button } from "../common/Button";
import { Loader } from "../common/Loader";
import { ProductCard } from "./ProductCard";

const STAGGER_DELAY_MS = 110;
const MAX_STAGGER_DELAY_MS = 660;

export interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  isLoading,
  error,
  hasActiveFilters,
  onRetry,
  onResetFilters,
}: ProductGridProps) {
  const [transitionCycle, setTransitionCycle] = useState(0);
  const wasLoadingRef = useRef(isLoading);

  // Signature of visible product IDs used to detect when filter/page results changed
  const productsSignature = useMemo(
    () => products.map((product) => product.id).join(","),
    [products]
  );
  const lastSignatureRef = useRef(productsSignature);

  useEffect(() => {
    const finishedLoading = wasLoadingRef.current && !isLoading;
    wasLoadingRef.current = isLoading;

    if (isLoading || error) {
      return;
    }

    // Increment cycle key only after a settled fetch so newly loaded cards animate cleanly once
    if (finishedLoading || lastSignatureRef.current !== productsSignature) {
      lastSignatureRef.current = productsSignature;
      setTransitionCycle((cycle) => cycle + 1);
    }
  }, [isLoading, error, productsSignature]);

  if (isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <Loader message="Loading products..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[420px] items-center justify-center py-6">
        <ErrorState
          title="Unable to load products"
          message={error}
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        key={`empty-${transitionCycle}`}
        className="animate-shop-card-enter flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/70 text-secondary">
          <FontAwesomeIcon
            icon={faBoxOpen}
            className="text-xl"
            aria-hidden="true"
          />
        </div>
        <h3 className="mt-4 font-heading text-lg font-semibold text-primary">
          No matching products found
        </h3>
        <p className="mt-2 max-w-md text-sm text-secondary">
          Try adjusting your search query, selected category, brand, or price
          range to view more electronics.
        </p>
        {hasActiveFilters && (
          <div className="mt-6">
            <Button variant="outline" size="md" onClick={onResetFilters}>
              Reset All Filters
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6 xl:grid-cols-4">
      {products.map((product, index) => {
        const delayMs = Math.min(
          index * STAGGER_DELAY_MS,
          MAX_STAGGER_DELAY_MS
        );

        return (
          <div
            key={`${transitionCycle}-${product.id}`}
            style={{ animationDelay: `${delayMs}ms` }}
            className="h-full animate-shop-card-enter"
          >
            <ProductCard product={product} />
          </div>
        );
      })}
    </div>
  );
}
