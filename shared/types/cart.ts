// Minimal cart entry persisted in browser storage; full product details are fetched from the backend.
export interface CartItem {
  productId: string;
  quantity: number;
}
