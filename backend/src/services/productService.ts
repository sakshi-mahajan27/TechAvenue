// Product catalogue service providing full list retrieval and single-product lookup.
import type { Product } from "@techavenue/shared";
import {
  findProductInMemory,
  getLoadedProducts,
} from "../store/memoryStore.js";
import { AppError } from "../utils/AppError.js";

export function listProducts(): Product[] {
  return getLoadedProducts();
}

export function getProductById(id: string): Product {
  const product = findProductInMemory(id);
  if (!product) {
    throw new AppError(`Product not found: ${id}`, 404);
  }
  return product;
}
