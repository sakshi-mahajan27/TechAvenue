import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders, faXmark } from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  loadBrands,
  loadCategories,
  loadProducts,
  selectProductBrands,
  selectProductCategories,
  selectProductPagination,
  selectProducts,
  selectProductsError,
  selectProductsLoading,
} from "../store/slices/productSlice";
import { ProductFilters } from "../components/product/ProductFilters";
import { ProductGrid } from "../components/product/ProductGrid";
import { formatCurrency } from "../utils/formatCurrency";

function parseNonNegativeParam(value: string | null): number | undefined {
  if (!value || value.trim() === "") {
    return undefined;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const pagination = useAppSelector(selectProductPagination);
  const categories = useAppSelector(selectProductCategories);
  const brands = useAppSelector(selectProductBrands);
  const isLoading = useAppSelector(selectProductsLoading);
  const error = useAppSelector(selectProductsError);

  const selectedCategory = searchParams.get("category") ?? "";
  const selectedBrand = searchParams.get("brand") ?? "";
  const rawMinPrice = parseNonNegativeParam(searchParams.get("minPrice"));
  const rawMaxPrice = parseNonNegativeParam(searchParams.get("maxPrice"));

  const [minPrice, maxPrice] = useMemo(() => {
    if (
      rawMinPrice !== undefined &&
      rawMaxPrice !== undefined &&
      rawMinPrice > rawMaxPrice
    ) {
      return [undefined, undefined];
    }
    return [rawMinPrice, rawMaxPrice];
  }, [rawMinPrice, rawMaxPrice]);

  useEffect(() => {
    const promise = dispatch(loadCategories());
    return () => {
      promise.abort();
    };
  }, [dispatch]);

  useEffect(() => {
    const promise = dispatch(loadBrands(selectedCategory || undefined));
    return () => {
      promise.abort();
    };
  }, [dispatch, selectedCategory]);

  const fetchFilteredProducts = useCallback(() => {
    return dispatch(
      loadProducts({
        category: selectedCategory || undefined,
        brand: selectedBrand || undefined,
        minPrice,
        maxPrice,
      })
    );
  }, [dispatch, selectedCategory, selectedBrand, minPrice, maxPrice]);

  useEffect(() => {
    const promise = fetchFilteredProducts();
    return () => {
      promise.abort();
    };
  }, [fetchFilteredProducts]);

  const updateParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value && value.trim().length > 0) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    setSearchParams(next);
  };

  const handleCategoryChange = (category: string) => {
    updateParams({
      category: category || undefined,
      brand: undefined,
    });
  };

  const handleBrandChange = (brand: string) => {
    updateParams({ brand: brand || undefined });
  };

  const handlePriceApply = (nextMin?: number, nextMax?: number) => {
    updateParams({
      minPrice: nextMin !== undefined ? String(nextMin) : undefined,
      maxPrice: nextMax !== undefined ? String(nextMax) : undefined,
    });
  };

  const handleResetFilters = () => {
    setSearchParams({});
  };

  const activeFilterCount =
    Number(Boolean(selectedCategory)) +
    Number(Boolean(selectedBrand)) +
    Number(minPrice !== undefined || maxPrice !== undefined);

  const hasActiveFilters = activeFilterCount > 0;
  const totalCount = pagination?.totalProducts ?? products.length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Catalogue
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            {selectedCategory || "All Electronics"}
          </h1>
          <p className="mt-1.5 text-sm text-secondary">
            {isLoading
              ? "Updating catalogue..."
              : `Showing ${totalCount} ${totalCount === 1 ? "product" : "products"}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileFiltersOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
        >
          <FontAwesomeIcon icon={faSliders} className="text-xs" aria-hidden="true" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-button-text">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {hasActiveFilters && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {selectedCategory && (
            <button
              type="button"
              onClick={() => handleCategoryChange("")}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Category: {selectedCategory}</span>
              <FontAwesomeIcon icon={faXmark} className="text-[11px] text-secondary" />
            </button>
          )}
          {selectedBrand && (
            <button
              type="button"
              onClick={() => handleBrandChange("")}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Brand: {selectedBrand}</span>
              <FontAwesomeIcon icon={faXmark} className="text-[11px] text-secondary" />
            </button>
          )}
          {(minPrice !== undefined || maxPrice !== undefined) && (
            <button
              type="button"
              onClick={() => handlePriceApply(undefined, undefined)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>
                Price:{" "}
                {minPrice !== undefined ? formatCurrency(minPrice) : "₹0"} –{" "}
                {maxPrice !== undefined ? formatCurrency(maxPrice) : "Any"}
              </span>
              <FontAwesomeIcon icon={faXmark} className="text-[11px] text-secondary" />
            </button>
          )}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-start">
        <ProductFilters
          categories={categories}
          brands={brands}
          selectedCategory={selectedCategory}
          selectedBrand={selectedBrand}
          minPrice={minPrice}
          maxPrice={maxPrice}
          hasActiveFilters={hasActiveFilters}
          onCategoryChange={handleCategoryChange}
          onBrandChange={handleBrandChange}
          onPriceApply={handlePriceApply}
          onResetFilters={handleResetFilters}
          isMobileOpen={isMobileFiltersOpen}
          onCloseMobile={() => setIsMobileFiltersOpen(false)}
        />

        <div className="min-w-0 flex-1">
          <ProductGrid
            products={products}
            isLoading={isLoading}
            error={error}
            hasActiveFilters={hasActiveFilters}
            onRetry={() => void fetchFilteredProducts()}
            onResetFilters={handleResetFilters}
          />
        </div>
      </div>
    </div>
  );
}
