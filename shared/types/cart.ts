import type { Product } from "./product.js";

// Cart entry storing the product snapshot and quantity so cart UI needs no backend rehydration.
export interface CartItem {
  product: Product;
  quantity: number;
}
