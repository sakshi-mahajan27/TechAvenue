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
  images: string[];
  specifications: Record<string, string>;
  featured: boolean;
}

export type ProductSortOption = "price-asc" | "price-desc";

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

export interface CategorySummary {
  name: ProductCategory;
  count: number;
}

export interface ProductDetailData {
  product: Product;
}

export interface ProductBatchData {
  products: Product[];
}

export interface CategoriesData {
  categories: CategorySummary[];
}

export interface BrandsData {
  brands: string[];
}
