import {
  PRODUCT_CATEGORIES,
  type CategorySummary,
  type Product,
  type ProductCategory,
  type ProductListData,
} from "@techavenue/shared";
import {
  findProductInMemory,
  getLoadedProducts,
} from "../store/memoryStore.js";
import { AppError } from "../utils/AppError.js";

export interface ProductFilterOptions {
  category?: ProductCategory;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
}

const CATEGORY_LOOKUP = new Map<string, ProductCategory>(
  PRODUCT_CATEGORIES.map((category) => [category.toLowerCase(), category])
);

export function resolveProductCategory(
  input: string
): ProductCategory | undefined {
  return CATEGORY_LOOKUP.get(input.trim().toLowerCase());
}

export function listProducts(filters: ProductFilterOptions): ProductListData {
  const allProducts = getLoadedProducts();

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
    return true;
  });

  const totalProducts = filtered.length;

  return {
    products: filtered,
    pagination: {
      currentPage: 1,
      pageSize: totalProducts,
      totalProducts,
      totalPages: totalProducts > 0 ? 1 : 0,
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

export function getCategories(): CategorySummary[] {
  const allProducts = getLoadedProducts();
  const counts = new Map<ProductCategory, number>();

  for (const product of allProducts) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }

  return PRODUCT_CATEGORIES.map((category) => ({
    name: category,
    count: counts.get(category) ?? 0,
  }));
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
