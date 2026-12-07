// Product catalogue API client helpers with AbortSignal cancellation support.
import type {
  ApiSuccess,
  BrandsData,
  CategoriesData,
  Product,
  ProductBatchData,
  ProductCategory,
  ProductDetailData,
  ProductListData,
  ProductSortOption,
} from "@techavenue/shared";
import { api } from "./api";

export interface ProductQueryParams {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: ProductSortOption;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export async function fetchProducts(
  filters: ProductQueryParams = {},
  signal?: AbortSignal
): Promise<ProductListData> {
  const params: Record<string, string | number> = {};

  if (filters.category) {
    params.category = filters.category;
  }
  if (filters.brand) {
    params.brand = filters.brand;
  }
  if (filters.minPrice !== undefined) {
    params.minPrice = filters.minPrice;
  }
  if (filters.maxPrice !== undefined) {
    params.maxPrice = filters.maxPrice;
  }
  if (filters.search) {
    params.search = filters.search;
  }
  if (filters.sort) {
    params.sort = filters.sort;
  }
  if (filters.featured !== undefined) {
    params.featured = String(filters.featured);
  }
  if (filters.page !== undefined) {
    params.page = filters.page;
  }
  if (filters.limit !== undefined) {
    params.limit = filters.limit;
  }

  const response = await api.get<ApiSuccess<ProductListData>>("/products", {
    params,
    signal,
  });
  return response.data.data;
}

export async function fetchCategories(
  signal?: AbortSignal
): Promise<ProductCategory[]> {
  const response = await api.get<ApiSuccess<CategoriesData>>(
    "/products/categories",
    { signal }
  );
  return response.data.data.categories;
}

export async function fetchBrands(
  category?: string,
  signal?: AbortSignal
): Promise<string[]> {
  const params = category ? { category } : undefined;
  const response = await api.get<ApiSuccess<BrandsData>>("/products/brands", {
    params,
    signal,
  });
  return response.data.data.brands;
}

export async function fetchProductById(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  const response = await api.get<ApiSuccess<ProductDetailData>>(
    `/products/${encodeURIComponent(id)}`,
    { signal }
  );
  return response.data.data.product;
}

// POSTs cart item IDs in batch so cart totals stay aligned with live backend pricing
export async function fetchProductsByIds(
  ids: string[],
  signal?: AbortSignal
): Promise<Product[]> {
  const response = await api.post<ApiSuccess<ProductBatchData>>(
    "/products/batch",
    { ids },
    { signal }
  );
  return response.data.data.products;
}
