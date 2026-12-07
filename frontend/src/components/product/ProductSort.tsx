// Sort dropdown synchronized with backend ProductSortOption keys via ShopPage URL parameters.
import type { ProductSortOption } from "@techavenue/shared";

export const DEFAULT_PRODUCT_SORT: ProductSortOption = "featured";

// Human-readable dropdown labels corresponding 1:1 with backend sort option keys
export const PRODUCT_SORT_LABELS: Record<ProductSortOption, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "rating-desc": "Rating: High to Low",
  "rating-asc": "Rating: Low to High",
  "discount-desc": "Discount: High to Low",
  "discount-asc": "Discount: Low to High",
};

const PRODUCT_SORT_OPTIONS_LIST: ReadonlyArray<{
  value: ProductSortOption;
  label: string;
}> = (Object.keys(PRODUCT_SORT_LABELS) as ProductSortOption[]).map((value) => ({
  value,
  label: PRODUCT_SORT_LABELS[value],
}));

export interface ProductSortProps {
  value: ProductSortOption;
  onChange: (nextSort: ProductSortOption) => void;
}

export function ProductSort({ value, onChange }: ProductSortProps) {
  return (
    <div className="flex items-center gap-2.5">
      <label
        htmlFor="product-sort"
        className="shrink-0 text-sm font-medium text-secondary"
      >
        Sort by:
      </label>
      <select
        id="product-sort"
        value={value}
        onChange={(e) => onChange(e.target.value as ProductSortOption)}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-56"
      >
        {PRODUCT_SORT_OPTIONS_LIST.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
