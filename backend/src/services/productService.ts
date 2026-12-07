import {
  PRODUCT_CATEGORIES,
  calculateDiscountPercentage,
  type Product,
  type ProductCategory,
  type ProductListData,
  type ProductSortOption,
} from "@techavenue/shared";
import {
  findProductInMemory,
  getLoadedProducts,
} from "../store/memoryStore.js";
import { AppError } from "../utils/AppError.js";

export const DEFAULT_PRODUCTS_PAGE_SIZE = 12;

export interface ProductFilterOptions {
  category?: ProductCategory;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: ProductSortOption;
  featured?: boolean;
  page?: number;
  limit?: number;
}

const CATEGORY_LOOKUP = new Map<string, ProductCategory>(
  PRODUCT_CATEGORIES.map((category) => [category.toLowerCase(), category])
);

export function resolveProductCategory(
  input: string
): ProductCategory | undefined {
  return CATEGORY_LOOKUP.get(input.trim().toLowerCase());
}

// Deterministic tie-breaker when primary sort values match across pages
function compareTieBreak(a: Product, b: Product): number {
  const reviewDiff = b.reviewCount - a.reviewCount;
  if (reviewDiff !== 0) {
    return reviewDiff;
  }
  return a.id.localeCompare(b.id);
}

const SORT_COMPARATORS: Record<
  ProductSortOption,
  (a: Product, b: Product) => number
> = {
  featured: (a, b) =>
    Number(b.featured) - Number(a.featured) || compareTieBreak(a, b),
  "price-asc": (a, b) => a.price - b.price || compareTieBreak(a, b),
  "price-desc": (a, b) => b.price - a.price || compareTieBreak(a, b),
  "rating-desc": (a, b) => b.rating - a.rating || compareTieBreak(a, b),
  "rating-asc": (a, b) => a.rating - b.rating || compareTieBreak(a, b),
  "discount-desc": (a, b) =>
    calculateDiscountPercentage(b.price, b.originalPrice) -
      calculateDiscountPercentage(a.price, a.originalPrice) ||
    compareTieBreak(a, b),
  "discount-asc": (a, b) =>
    calculateDiscountPercentage(a.price, a.originalPrice) -
      calculateDiscountPercentage(b.price, b.originalPrice) ||
    compareTieBreak(a, b),
};

/**
 * Filters, searches, sorts across all matches, and slices the requested catalogue page.
 */
export function listProducts(filters: ProductFilterOptions): ProductListData {
  const allProducts = getLoadedProducts();
  const normalizedSearch = filters.search?.trim().toLowerCase();

  const filtered = allProducts.filter((product) => {
    if (filters.category && product.category !== filters.category) {
      return false;
    }
    if (
      filters.brand &&
      product.brand.toLowerCase() !== filters.brand.toLowerCase()
    ) {
      return false;
    }
    if (filters.minPrice !== undefined && product.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && product.price > filters.maxPrice) {
      return false;
    }
    if (filters.featured !== undefined && product.featured !== filters.featured) {
      return false;
    }
    if (normalizedSearch) {
      const matchesSearch =
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.brand.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch);
      if (!matchesSearch) {
        return false;
      }
    }
    return true;
  });

  // Sort a shallow copy before pagination so global order stays intact without mutating store state
  const activeSort: ProductSortOption = filters.sort ?? "featured";
  const sorted = [...filtered].sort(SORT_COMPARATORS[activeSort]);

  const pageSize = filters.limit ?? DEFAULT_PRODUCTS_PAGE_SIZE;
  const totalProducts = sorted.length;
  const totalPages = totalProducts > 0 ? Math.ceil(totalProducts / pageSize) : 0;
  const requestedPage = filters.page ?? 1;
  // Clamp requested page within available range when narrow filters shrink result sets
  const currentPage =
    totalPages > 0 ? Math.min(Math.max(1, requestedPage), totalPages) : 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedProducts = sorted.slice(startIndex, startIndex + pageSize);

  return {
    products: paginatedProducts,
    pagination: {
      currentPage,
      pageSize,
      totalProducts,
      totalPages,
    },
  };
}

export function getProductById(id: string): Product {
  const product = findProductInMemory(id);
  if (!product) {
    throw new AppError(`Product not found: ${id}`, 404);
  }
  return product;
}

export function getCategories(): ProductCategory[] {
  const allProducts = getLoadedProducts();
  const availableCategories = new Set(
    allProducts.map((product) => product.category)
  );

  return PRODUCT_CATEGORIES.filter((category) =>
    availableCategories.has(category)
  );
}

export function getBrands(category?: ProductCategory): string[] {
  const allProducts = getLoadedProducts();
  const brands = new Set<string>();

  for (const product of allProducts) {
    if (!category || product.category === category) {
      brands.add(product.brand);
    }
  }

  return Array.from(brands).sort((a, b) => a.localeCompare(b));
}

/**
 * Resolves unique product IDs for guest/persisted cart hydration, silently omitting missing items.
 */
export function getProductsByBatch(ids: string[]): Product[] {
  const seen = new Set<string>();
  const resolved: Product[] = [];

  for (const rawId of ids) {
    const id = rawId.trim();
    if (!id || seen.has(id)) {
      continue;
    }
    seen.add(id);
    const product = findProductInMemory(id);
    if (product) {
      resolved.push(product);
    }
  }

  return resolved;
}
