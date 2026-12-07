// Shared product domain types and canonical category/sort enums reused by frontend and backend.
export const PRODUCT_CATEGORIES = [
  "Smartphones",
  "Laptops",
  "Tablets",
  "Headphones & Earbuds",
  "Smartwatches",
  "Cameras",
  "Monitors",
  "Gaming Accessories",
  "Speakers",
  "Computer Accessories",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  description: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  specifications: Record<string, string>;
  featured: boolean;
}

// Supported backend sorting options; "featured" acts as the default Shop order
export const PRODUCT_SORT_OPTIONS = [
  "featured",
  "price-asc",
  "price-desc",
  "rating-desc",
  "rating-asc",
  "discount-desc",
  "discount-asc",
] as const;

export type ProductSortOption = (typeof PRODUCT_SORT_OPTIONS)[number];

export interface PaginationMeta {
  currentPage: number;
  pageSize: number;
  totalProducts: number;
  totalPages: number;
}

export interface ProductListData {
  products: Product[];
  pagination: PaginationMeta;
}

export interface ProductDetailData {
  product: Product;
}

export interface ProductBatchData {
  products: Product[];
}

export interface CategoriesData {
  categories: ProductCategory[];
}

export interface BrandsData {
  brands: string[];
}
