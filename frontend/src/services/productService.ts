// Product catalogue API client helpers for full catalogue fetch and product details.
import type {
  ApiSuccess,
  Product,
  ProductDetailData,
  ProductListData,
} from "@techavenue/shared";
import { api } from "./api";

export async function fetchProducts(): Promise<Product[]> {
  const response = await api.get<ApiSuccess<ProductListData>>("/products");
  return response.data.data.products;
}

export async function fetchProductById(id: string): Promise<Product> {
  const response = await api.get<ApiSuccess<ProductDetailData>>(
    `/products/${encodeURIComponent(id)}`
  );
  return response.data.data.product;
}
