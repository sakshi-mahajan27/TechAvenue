// Desktop sidebar and mobile drawer providing category, brand, and custom price-range filtering.
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateLeft, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { ProductCategory } from "@techavenue/shared";
import { Button } from "../common/Button";
import { Input } from "../common/Input";

export interface ProductFiltersProps {
  categories: ProductCategory[];
  brands: string[];
  selectedCategory: string;
  selectedBrand: string;
  minPrice?: number;
  maxPrice?: number;
  hasActiveFilters: boolean;
  onCategoryChange: (category: string) => void;
  onBrandChange: (brand: string) => void;
  onPriceApply: (minPrice?: number, maxPrice?: number) => void;
  onResetFilters: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function ProductFilters({
  categories,
  brands,
  selectedCategory,
  selectedBrand,
  minPrice,
  maxPrice,
  hasActiveFilters,
  onCategoryChange,
  onBrandChange,
  onPriceApply,
  onResetFilters,
  isMobileOpen,
  onCloseMobile,
}: ProductFiltersProps) {
  const [minInput, setMinInput] = useState(
    minPrice !== undefined ? String(minPrice) : ""
  );
  const [maxInput, setMaxInput] = useState(
    maxPrice !== undefined ? String(maxPrice) : ""
  );
  const [priceError, setPriceError] = useState<string | null>(null);

  // Keep controlled min/max inputs synced when URL params reset or change externally
  useEffect(() => {
    setMinInput(minPrice !== undefined ? String(minPrice) : "");
    setMaxInput(maxPrice !== undefined ? String(maxPrice) : "");
    setPriceError(null);
  }, [minPrice, maxPrice]);

  // Lock background scroll and allow closing the mobile filter sheet with Escape
  useEffect(() => {
    if (!isMobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileOpen, onCloseMobile]);

  // Validate numeric bounds before pushing min/max price filter params to the shop URL
  const handlePriceSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedMin = minInput.trim();
    const trimmedMax = maxInput.trim();

    const parsedMin = trimmedMin ? Number(trimmedMin) : undefined;
    const parsedMax = trimmedMax ? Number(trimmedMax) : undefined;

    if (
      parsedMin !== undefined &&
      (!Number.isFinite(parsedMin) || parsedMin < 0)
    ) {
      setPriceError("Minimum price must be a non-negative number.");
      return;
    }

    if (
      parsedMax !== undefined &&
      (!Number.isFinite(parsedMax) || parsedMax < 0)
    ) {
      setPriceError("Maximum price must be a non-negative number.");
      return;
    }

    if (
      parsedMin !== undefined &&
      parsedMax !== undefined &&
      parsedMin > parsedMax
    ) {
      setPriceError("Minimum price cannot exceed maximum price.");
      return;
    }

    setPriceError(null);
    onPriceApply(parsedMin, parsedMax);
    onCloseMobile();
  };

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-heading text-base font-semibold text-primary">
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              onResetFilters();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
          >
            <FontAwesomeIcon icon={faRotateLeft} className="text-[11px]" />
            Reset all
          </button>
        )}
      </div>

      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Category
        </h3>
        <ul className="mt-3 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => {
                onCategoryChange("");
                onCloseMobile();
              }}
              className={[
                "w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                !selectedCategory
                  ? "bg-brand font-medium text-button-text"
                  : "text-primary hover:bg-muted/60",
              ].join(" ")}
            >
              All Categories
            </button>
          </li>
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <li key={category}>
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange(category);
                    onCloseMobile();
                  }}
                  className={[
                    "w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    isActive
                      ? "bg-brand font-medium text-button-text"
                      : "text-secondary hover:bg-muted/60 hover:text-primary",
                  ].join(" ")}
                >
                  {category}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-t border-border pt-5">
        <label
          htmlFor="brand-filter"
          className="block text-xs font-semibold uppercase tracking-wider text-secondary"
        >
          Brand
        </label>
        <select
          id="brand-filter"
          value={selectedBrand}
          onChange={(e) => {
            onBrandChange(e.target.value);
            onCloseMobile();
          }}
          className="mt-2.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <form
        onSubmit={handlePriceSubmit}
        className="space-y-3 border-t border-border pt-5"
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            label="Min"
            type="number"
            min={0}
            step={100}
            placeholder="0"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
          />
          <Input
            label="Max"
            type="number"
            min={0}
            step={100}
            placeholder="Any"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
          />
        </div>

        {priceError && (
          <p role="alert" className="text-xs font-medium text-error">
            {priceError}
          </p>
        )}

        <div className="flex gap-2">
          <Button type="submit" variant="secondary" size="sm" fullWidth>
            Apply Price
          </Button>
          {(minPrice !== undefined || maxPrice !== undefined) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setMinInput("");
                setMaxInput("");
                setPriceError(null);
                onPriceApply(undefined, undefined);
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </form>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Product filters"
        className="hidden w-64 shrink-0 lg:block"
      >
        <div className="rounded-xl border border-border bg-surface p-5">
          {filterContent}
        </div>
      </aside>

      {/* Portal mobile drawer to body to keep fixed positioning outside page transition layers */}
      {isMobileOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
          >
            <div
              className="animate-fade-in fixed inset-0 bg-noir/50"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <div className="animate-slide-in-left relative flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-surface p-6 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-heading text-lg font-bold text-primary">
                  Filter Products
                </span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close filters"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-primary hover:bg-muted/60"
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
                </button>
              </div>
              {filterContent}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
