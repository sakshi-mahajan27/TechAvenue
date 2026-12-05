import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Product } from "@techavenue/shared";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCTS_DATA_PATH = path.resolve(__dirname, "../../data/products.json");

let loadedProducts: Product[] = [];
const productByIdMap = new Map<string, Product>();

export function loadProductsIntoMemory(): Product[] {
  if (!fs.existsSync(PRODUCTS_DATA_PATH)) {
    throw new Error(`Product dataset not found at ${PRODUCTS_DATA_PATH}`);
  }

  const raw = fs.readFileSync(PRODUCTS_DATA_PATH, "utf-8");
  const parsed: unknown = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid product dataset format: expected a JSON array.");
  }

  const products = parsed as Product[];
  productByIdMap.clear();

  for (const product of products) {
    productByIdMap.set(product.id, product);
  }

  loadedProducts = products;
  return loadedProducts;
}

export function getLoadedProducts(): Product[] {
  if (loadedProducts.length === 0) {
    return loadProductsIntoMemory();
  }
  return loadedProducts;
}

export function findProductInMemory(id: string): Product | undefined {
  if (loadedProducts.length === 0) {
    loadProductsIntoMemory();
  }
  return productByIdMap.get(id);
}
