import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { ErrorState } from "../common/ErrorState";
import { Button } from "../common/Button";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton } from "./ProductCardSkeleton";

const SKELETON_COUNT = 12;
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
  const [hasLoadedOnce, setHasLoadedOnce] = useState(
    () => !isLoading && products.length > 0
  );
  const [transitionCycle, setTransitionCycle] = useState(0);
  const lastSettledSignatureRef = useRef<string | null>(null);

  const productsSignature = useMemo(
    () => products.map((product) => product.id).join(","),
    [products]
  );

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (products.length > 0 || error !== null || hasActiveFilters) {
      setHasLoadedOnce(true);
    }

    if (lastSettledSignatureRef.current !== productsSignature) {
      lastSettledSignatureRef.current = productsSignature;
      setTransitionCycle((cycle) => cycle + 1);
    }
  }, [isLoading, products.length, error, hasActiveFilters, productsSignature]);

  if (isLoading && !hasLoadedOnce) {
    return (
      <div
        aria-label="Loading products"
        className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6 xl:grid-cols-4"
      >
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error && !isLoading) {
    return (
      <div className="py-10">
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
        className={[
          "flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center transition-opacity duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
          isLoading ? "pointer-events-none opacity-30" : "animate-shop-card-enter",
        ].join(" ")}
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
    <div
      aria-busy={isLoading}
      className={[
        "grid grid-cols-2 gap-4 transition-opacity duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] md:grid-cols-3 lg:gap-6 xl:grid-cols-4",
        isLoading ? "pointer-events-none opacity-25" : "opacity-100",
      ].join(" ")}
    >
      {products.map((product, index) => {
        const delayMs = Math.min(
          index * STAGGER_DELAY_MS,
          MAX_STAGGER_DELAY_MS
        );

        return (
          <div
            key={`${transitionCycle}-${product.id}`}
            style={
              isLoading ? undefined : { animationDelay: `${delayMs}ms` }
            }
            className={`h-full${isLoading ? "" : " animate-shop-card-enter"}`}
          >
            <ProductCard product={product} />
          </div>
        );
      })}
    </div>
  );
}
