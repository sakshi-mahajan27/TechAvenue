// Catalogue browsing page: synchronizes search, category, brand, price, sort, and page filters with URL params.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faSliders,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import {
  PRODUCT_SORT_OPTIONS,
  type ProductSortOption,
} from "@techavenue/shared";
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
  selectProductsListStatus,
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
const SEARCH_DEBOUNCE_MS = 300;

function parseNonNegativeParam(value: string | null): number | undefined {
  if (!value || value.trim() === "") {
    return undefined;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

function parsePositiveIntParam(value: string | null): number | undefined {
  if (!value || value.trim() === "") {
    return undefined;
  }
  const num = Number(value);
  return Number.isInteger(num) && num >= 1 ? num : undefined;
}

function parseSortParam(value: string | null): ProductSortOption {
  if (
    value &&
    (PRODUCT_SORT_OPTIONS as readonly string[]).includes(value)
  ) {
    return value as ProductSortOption;
  }
  return DEFAULT_PRODUCT_SORT;
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const listingTopRef = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const pagination = useAppSelector(selectProductPagination);
  const categories = useAppSelector(selectProductCategories);
  const brands = useAppSelector(selectProductBrands);
  const listStatus = useAppSelector(selectProductsListStatus);
  // Treat initial unfetched state as loading to prevent a one-frame empty-state flash
  const isLoading = listStatus === "loading" || listStatus === "idle";
  const error = useAppSelector(selectProductsError);

  useRestoreScroll(!isLoading);

  // URL search params act as the single source of truth so filters survive refresh and history nav
  const selectedCategory = searchParams.get("category") ?? "";
  const selectedBrand = searchParams.get("brand") ?? "";
  const rawMinPrice = parseNonNegativeParam(searchParams.get("minPrice"));
  const rawMaxPrice = parseNonNegativeParam(searchParams.get("maxPrice"));
  const urlSearch = searchParams.get("search") ?? "";
  const selectedSort = parseSortParam(searchParams.get("sort"));
  const currentPage = parsePositiveIntParam(searchParams.get("page")) ?? 1;

  const [searchInput, setSearchInput] = useState(urlSearch);

  // Keep controlled search input aligned when URL params change via browser back/forward navigation
  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  // Debounce typed search queries before updating URL params and resetting to page 1
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    const trimmedUrl = urlSearch.trim();
    if (trimmedInput === trimmedUrl) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (trimmedInput) {
          next.set("search", trimmedInput);
        } else {
          next.delete("search");
        }
        next.delete("page");
        return next;
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [searchInput, urlSearch, setSearchParams]);

  // Guard against inverted price bounds entered manually via URL query params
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

  // Load sidebar category list once on mount
  useEffect(() => {
    const promise = dispatch(loadCategories());
    return () => {
      promise.abort();
    };
  }, [dispatch]);

  // Reload brand options dynamically when the active category changes
  useEffect(() => {
    const promise = dispatch(loadBrands(selectedCategory || undefined));
    return () => {
      promise.abort();
    };
  }, [dispatch, selectedCategory]);

  // Dispatches filtered, sorted, and paginated product query from current URL parameters
  const fetchFilteredProducts = useCallback(() => {
    return dispatch(
      loadProducts({
        category: selectedCategory || undefined,
        brand: selectedBrand || undefined,
        minPrice,
        maxPrice,
        search: urlSearch.trim() || undefined,
        sort: selectedSort,
        page: currentPage,
        limit: PAGE_SIZE,
      })
    );
  }, [
    dispatch,
    selectedCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    urlSearch,
    selectedSort,
    currentPage,
  ]);

  // Refetch catalog whenever any URL filter, sort, or page value changes, aborting stale requests
  useEffect(() => {
    const promise = fetchFilteredProducts();
    return () => {
      promise.abort();
    };
  }, [fetchFilteredProducts]);

  // Helper that writes non-empty filter keys into the URL and optionally resets pagination
  const updateParams = (
    updates: Record<string, string | undefined>,
    options: { resetPage?: boolean } = {}
  ) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value && value.trim().length > 0) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    if (options.resetPage) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  // Changing category clears any stale brand filter and returns to page 1
  const handleCategoryChange = (category: string) => {
    updateParams(
      {
        category: category || undefined,
        brand: undefined,
      },
      { resetPage: true }
    );
  };

  const handleBrandChange = (brand: string) => {
    updateParams({ brand: brand || undefined }, { resetPage: true });
  };

  const handlePriceApply = (nextMin?: number, nextMax?: number) => {
    updateParams(
      {
        minPrice: nextMin !== undefined ? String(nextMin) : undefined,
        maxPrice: nextMax !== undefined ? String(nextMax) : undefined,
      },
      { resetPage: true }
    );
  };

  const handleSortChange = (nextSort: ProductSortOption) => {
    updateParams(
      { sort: nextSort === DEFAULT_PRODUCT_SORT ? undefined : nextSort },
      { resetPage: true }
    );
  };

  const handleClearSearch = () => {
    setSearchInput("");
    updateParams({ search: undefined }, { resetPage: true });
  };

  // Scrolls back to top of the product listing when switching result pages
  const handlePageChange = (nextPage: number) => {
    updateParams({ page: nextPage > 1 ? String(nextPage) : undefined });
    listingTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const hasCustomSort = selectedSort !== DEFAULT_PRODUCT_SORT;
  const activeFilterCount =
    Number(Boolean(selectedCategory)) +
    Number(Boolean(selectedBrand)) +
    Number(minPrice !== undefined || maxPrice !== undefined) +
    Number(Boolean(urlSearch.trim())) +
    Number(hasCustomSort);

  const hasActiveFilters = activeFilterCount > 0;
  const totalCount = pagination?.totalProducts ?? products.length;
  const resolvedPage = pagination?.currentPage ?? currentPage;
  const resolvedPageSize = pagination?.pageSize ?? PAGE_SIZE;
  const resolvedTotalPages = pagination?.totalPages ?? 0;

  const rangeStart =
    totalCount > 0 ? (resolvedPage - 1) * resolvedPageSize + 1 : 0;
  const rangeEnd = Math.min(resolvedPage * resolvedPageSize, totalCount);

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
              : totalCount === 0
                ? "Showing 0 products"
                : resolvedTotalPages > 1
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
          {urlSearch.trim() && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-primary hover:border-primary"
            >
              <span>Search: &ldquo;{urlSearch.trim()}&rdquo;</span>
              <FontAwesomeIcon
                icon={faXmark}
                className="text-[11px] text-secondary"
              />
            </button>
          )}
          {selectedCategory && (
            <button
              type="button"
              onClick={() => handleCategoryChange("")}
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
              onClick={() => handleBrandChange("")}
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
              onClick={() => handlePriceApply(undefined, undefined)}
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
              onClick={() => handleSortChange(DEFAULT_PRODUCT_SORT)}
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
          onCategoryChange={handleCategoryChange}
          onBrandChange={handleBrandChange}
          onPriceApply={handlePriceApply}
          onResetFilters={handleResetFilters}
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
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by product, brand, or category..."
                className="w-full appearance-none rounded-lg border border-border bg-surface py-2.5 pl-10 pr-9 text-sm text-primary placeholder:text-secondary/70 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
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

            <ProductSort value={selectedSort} onChange={handleSortChange} />
          </div>

          <ProductGrid
            products={products}
            isLoading={isLoading}
            error={error}
            hasActiveFilters={hasActiveFilters}
            onRetry={() => void fetchFilteredProducts()}
            onResetFilters={handleResetFilters}
          />

          {!isLoading && !error && resolvedTotalPages > 1 && (
            <Pagination
              currentPage={resolvedPage}
              totalPages={resolvedTotalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}
