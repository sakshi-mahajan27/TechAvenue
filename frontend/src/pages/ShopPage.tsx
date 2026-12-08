// Catalogue browsing page: performs client-side search, filtering, sorting, and pagination over Redux products.
import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faSliders,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import {
  calculateDiscountPercentage,
  PRODUCT_CATEGORIES,
  type Product,
  type ProductSortOption,
} from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  loadProducts,
  resetProductFilters,
  selectProductFilters,
  selectProducts,
  selectProductsError,
  selectProductsListStatus,
  setBrandFilter,
  setCategoryFilter,
  setPageFilter,
  setPriceFilter,
  setSearchFilter,
  setSortFilter,
} from "../store/slices/productSlice";
import { ProductFilters } from "../components/product/ProductFilters";
import { ProductGrid } from "../components/product/ProductGrid";
import {
  DEFAULT_PRODUCT_SORT,
  PRODUCT_SORT_LABELS,
  ProductSort,
} from "../components/product/ProductSort";
import { Pagination } from "../components/product/Pagination";
import { useRestoreScroll } from "../hooks/useRestoreScroll";
import { formatCurrency } from "../utils/formatCurrency";

const PAGE_SIZE = 12;

// Single-key comparators relying on ES2019+ stable sort to preserve catalogue order on ties
const SORT_COMPARATORS: Record<
  ProductSortOption,
  (a: Product, b: Product) => number
> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "rating-desc": (a, b) => b.rating - a.rating,
  "rating-asc": (a, b) => a.rating - b.rating,
  "discount-desc": (a, b) =>
    calculateDiscountPercentage(b.price, b.originalPrice) -
    calculateDiscountPercentage(a.price, a.originalPrice),
  "discount-asc": (a, b) =>
    calculateDiscountPercentage(a.price, a.originalPrice) -
    calculateDiscountPercentage(b.price, b.originalPrice),
};

export function ShopPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const listingTopRef = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectProductFilters);
  const allProducts = useAppSelector(selectProducts);
  const listStatus = useAppSelector(selectProductsListStatus);
  const isLoading = listStatus === "loading" || listStatus === "idle";
  const error = useAppSelector(selectProductsError);

  useRestoreScroll(!isLoading);

  // Load the complete catalogue once per session if it has not been fetched yet
  useEffect(() => {
    if (listStatus === "idle") {
      void dispatch(loadProducts());
    }
  }, [listStatus, dispatch]);

  const {
    category: selectedCategory,
    brand: selectedBrand,
    minPrice: rawMinPrice,
    maxPrice: rawMaxPrice,
    search: selectedSearch,
    sort: selectedSort,
    page: currentPage,
  } = filters;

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

  // Derive available categories from the loaded catalogue in canonical order
  const categories = useMemo(
    () =>
      PRODUCT_CATEGORIES.filter((category) =>
        allProducts.some((product) => product.category === category)
      ),
    [allProducts]
  );

  // Derive brand options from all products in the active category (never only the current page)
  const brands = useMemo(() => {
    const brandSet = new Set<string>();
    for (const product of allProducts) {
      if (!selectedCategory || product.category === selectedCategory) {
        brandSet.add(product.brand);
      }
    }
    return Array.from(brandSet).sort((a, b) => a.localeCompare(b));
  }, [allProducts, selectedCategory]);

  // Apply search, category, brand, and price filters locally across the loaded catalogue
  const filteredProducts = useMemo(() => {
    const query = selectedSearch.trim().toLowerCase();

    return allProducts.filter((product) => {
      if (selectedCategory && product.category !== selectedCategory) {
        return false;
      }
      if (
        selectedBrand &&
        product.brand.toLowerCase() !== selectedBrand.toLowerCase()
      ) {
        return false;
      }
      if (minPrice !== undefined && product.price < minPrice) {
        return false;
      }
      if (maxPrice !== undefined && product.price > maxPrice) {
        return false;
      }
      if (query) {
        const matchesSearch =
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query);
        if (!matchesSearch) {
          return false;
        }
      }
      return true;
    });
  }, [allProducts, selectedCategory, selectedBrand, minPrice, maxPrice, selectedSearch]);

  // Sort a shallow copy so Redux catalogue state is never mutated
  const sortedProducts = useMemo(
    () => [...filteredProducts].sort(SORT_COMPARATORS[selectedSort]),
    [filteredProducts, selectedSort]
  );

  const totalCount = sortedProducts.length;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const resolvedPage =
    totalPages > 0 ? Math.min(Math.max(1, currentPage), totalPages) : 1;
  const startIndex = (resolvedPage - 1) * PAGE_SIZE;
  const visibleProducts = sortedProducts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  // Scrolls back to top of the product listing when switching result pages
  const handlePageChange = (nextPage: number) => {
    dispatch(setPageFilter(nextPage));
    listingTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasCustomSort = selectedSort !== DEFAULT_PRODUCT_SORT;
  const activeFilterCount =
    Number(Boolean(selectedCategory)) +
    Number(Boolean(selectedBrand)) +
    Number(minPrice !== undefined || maxPrice !== undefined) +
    Number(Boolean(selectedSearch.trim())) +
    Number(hasCustomSort);

  const hasActiveFilters = activeFilterCount > 0;
  const rangeStart = totalCount > 0 ? startIndex + 1 : 0;
  const rangeEnd = Math.min(resolvedPage * PAGE_SIZE, totalCount);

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
              ? "Loading catalogue..."
              : totalCount === 0
                ? "Showing 0 products"
                : totalPages > 1
                  ? `Showing ${rangeStart}–${rangeEnd} of ${totalCount} products`
                  : `Showing ${totalCount} ${totalCount === 1 ? "product" : "products"}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileFiltersOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
        >
          <FontAwesomeIcon
            icon={faSliders}
            className="text-xs"
            aria-hidden="true"
          />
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
          {selectedSearch.trim() && (
            <button
              type="button"
              onClick={() => dispatch(setSearchFilter(""))}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Search: &ldquo;{selectedSearch.trim()}&rdquo;</span>
              <FontAwesomeIcon
                icon={faXmark}
                className="text-[11px] text-secondary"
              />
            </button>
          )}
          {selectedCategory && (
            <button
              type="button"
              onClick={() => dispatch(setCategoryFilter(""))}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Category: {selectedCategory}</span>
              <FontAwesomeIcon
                icon={faXmark}
                className="text-[11px] text-secondary"
              />
            </button>
          )}
          {selectedBrand && (
            <button
              type="button"
              onClick={() => dispatch(setBrandFilter(""))}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Brand: {selectedBrand}</span>
              <FontAwesomeIcon
                icon={faXmark}
                className="text-[11px] text-secondary"
              />
            </button>
          )}
          {(minPrice !== undefined || maxPrice !== undefined) && (
            <button
              type="button"
              onClick={() =>
                dispatch(setPriceFilter({ minPrice: undefined, maxPrice: undefined }))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>
                Price:{" "}
                {minPrice !== undefined ? formatCurrency(minPrice) : "₹0"} –{" "}
                {maxPrice !== undefined ? formatCurrency(maxPrice) : "Any"}
              </span>
              <FontAwesomeIcon
                icon={faXmark}
                className="text-[11px] text-secondary"
              />
            </button>
          )}
          {hasCustomSort && (
            <button
              type="button"
              onClick={() => dispatch(setSortFilter(DEFAULT_PRODUCT_SORT))}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Sort: {PRODUCT_SORT_LABELS[selectedSort]}</span>
              <FontAwesomeIcon
                icon={faXmark}
                className="text-[11px] text-secondary"
              />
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
          onCategoryChange={(cat) => dispatch(setCategoryFilter(cat))}
          onBrandChange={(brand) => dispatch(setBrandFilter(brand))}
          onPriceApply={(nextMin, nextMax) =>
            dispatch(setPriceFilter({ minPrice: nextMin, maxPrice: nextMax }))
          }
          onResetFilters={() => dispatch(resetProductFilters())}
          isMobileOpen={isMobileFiltersOpen}
          onCloseMobile={() => setIsMobileFiltersOpen(false)}
        />

        <div ref={listingTopRef} className="min-w-0 flex-1 scroll-mt-20">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <label htmlFor="product-search" className="sr-only">
                Search products
              </label>
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-secondary"
                aria-hidden="true"
              />
              <input
                id="product-search"
                type="search"
                value={selectedSearch}
                onChange={(e) => dispatch(setSearchFilter(e.target.value))}
                placeholder="Search by product, brand, or category..."
                className="w-full appearance-none rounded-lg border border-border bg-surface py-2.5 pl-10 pr-9 text-sm text-primary placeholder:text-secondary/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
              {selectedSearch && (
                <button
                  type="button"
                  onClick={() => dispatch(setSearchFilter(""))}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-secondary transition-colors hover:bg-muted/60 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <FontAwesomeIcon
                    icon={faXmark}
                    className="text-xs"
                    aria-hidden="true"
                  />
                </button>
              )}
            </div>

            <ProductSort
              value={selectedSort}
              onChange={(nextSort) => dispatch(setSortFilter(nextSort))}
            />
          </div>

          <ProductGrid
            products={visibleProducts}
            isLoading={isLoading}
            error={error}
            hasActiveFilters={hasActiveFilters}
            onRetry={() => void dispatch(loadProducts())}
            onResetFilters={() => dispatch(resetProductFilters())}
          />

          {!isLoading && !error && totalPages > 1 && (
            <Pagination
              currentPage={resolvedPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}
