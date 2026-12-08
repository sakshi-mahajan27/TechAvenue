// Shopping cart slice: stores active product snapshots and quantities backed by techavenue_cart.
import {
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  calculateOrderPricing,
  type CartItem,
  type Product,
} from "@techavenue/shared";
import { readCartFromStorage } from "../../utils/storage";
import type { RootState } from "../store";

export interface AddToCartPayload {
  product: Product;
  quantity?: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: readCartFromStorage().items,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Adds a product snapshot to the cart or increases quantity when already present
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const productId = action.payload.product.id.trim();
      if (!productId) {
        return;
      }

      const rawQty = action.payload.quantity ?? 1;
      const quantity = Number.isFinite(rawQty)
        ? Math.max(1, Math.floor(rawQty))
        : 1;

      const existing = state.items.find((item) => item.product.id === productId);
      if (existing) {
        existing.quantity += quantity;
        existing.product = action.payload.product;
      } else {
        state.items.push({ product: action.payload.product, quantity });
      }
    },

    // Increases quantity by 1 for an existing cart item
    incrementQuantity(state, action: PayloadAction<string>) {
      const existing = state.items.find(
        (item) => item.product.id === action.payload
      );
      if (existing) {
        existing.quantity += 1;
      }
    },

    // Removing the last unit deletes the item from the cart
    decrementQuantity(state, action: PayloadAction<string>) {
      const index = state.items.findIndex(
        (item) => item.product.id === action.payload
      );
      const existing = index !== -1 ? state.items[index] : undefined;
      if (!existing) {
        return;
      }

      if (existing.quantity <= 1) {
        state.items.splice(index, 1);
      } else {
        existing.quantity -= 1;
      }
    },

    // Removes an item from the cart by product ID
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.product.id !== action.payload
      );
    },

    // Empties the active shopping cart
    clearCart(state) {
      state.items = [];
    },

    // Updates stored product snapshots when the authoritative catalogue refreshes
    syncCartWithCatalogue(state, action: PayloadAction<Product[]>) {
      const catalogueById = new Map(
        action.payload.map((product) => [product.id, product])
      );
      state.items = state.items
        .map((item) => {
          const freshProduct = catalogueById.get(item.product.id);
          return freshProduct ? { ...item, product: freshProduct } : null;
        })
        .filter((item): item is CartItem => Boolean(item));
    },
  },
});

export const {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart,
  syncCartWithCatalogue,
} = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartItemQuantity = (state: RootState, productId: string) =>
  state.cart.items.find((item) => item.product.id === productId)?.quantity ?? 0;

// Memoized totals derived directly from active cart items and quantities
export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartSubtotal = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.product.price * item.quantity, 0)
);

export const selectCartPricing = createSelector(
  [selectCartSubtotal],
  (subtotal) => calculateOrderPricing(subtotal, "standard")
);

export default cartSlice.reducer;
