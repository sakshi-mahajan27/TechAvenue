import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { ErrorState } from "../common/ErrorState";
import { Button } from "../common/Button";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton } from "./ProductCardSkeleton";

const SKELETON_COUNT = 12;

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
  if (isLoading) {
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

  if (error) {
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
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface px-6 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/70 text-secondary">
          <FontAwesomeIcon icon={faBoxOpen} className="text-xl" aria-hidden="true" />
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
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
