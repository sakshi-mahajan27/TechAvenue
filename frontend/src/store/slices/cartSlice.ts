import {
  createAsyncThunk,
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  calculateOrderPricing,
  type CartItem,
  type Product,
} from "@techavenue/shared";
import { fetchProductsByIds } from "../../services/productService";
import { getApiErrorMessage } from "../../utils/errorHandler";
import { normalizeCartItems, readCartFromStorage } from "../../utils/storage";
import type { RootState } from "../store";

type ResolveStatus = "idle" | "loading" | "succeeded" | "failed";

export interface AddToCartPayload {
  productId: string;
  quantity?: number;
}

export interface CartState {
  items: CartItem[];
  resolvedProducts: Record<string, Product>;
  resolveStatus: ResolveStatus;
  resolveError: string | null;
}

const initialState: CartState = {
  items: readCartFromStorage(null),
  resolvedProducts: {},
  resolveStatus: "idle",
  resolveError: null,
};

export const resolveCartProducts = createAsyncThunk<
  { requestedIds: string[]; products: Product[] },
  string[] | undefined,
  { state: RootState; rejectValue: string }
>(
  "cart/resolveCartProducts",
  async (explicitIds, { getState, rejectWithValue, signal }) => {
    const ids = explicitIds ?? getState().cart.items.map((item) => item.productId);
    const uniqueIds = Array.from(
      new Set(ids.map((id) => id.trim()).filter(Boolean))
    );

    if (uniqueIds.length === 0) {
      return { requestedIds: [], products: [] };
    }

    try {
      const products = await fetchProductsByIds(uniqueIds, signal);
      return { requestedIds: uniqueIds, products };
    } catch (err) {
      return rejectWithValue(
        getApiErrorMessage(err, "Unable to load cart product details.")
      );
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<AddToCartPayload>) {
      const productId = action.payload.productId.trim();
      if (!productId) {
        return;
      }

      const rawQty = action.payload.quantity ?? 1;
      const quantity = Number.isFinite(rawQty)
        ? Math.max(1, Math.floor(rawQty))
        : 1;

      const existing = state.items.find((item) => item.productId === productId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ productId, quantity });
      }
    },

    incrementQuantity(state, action: PayloadAction<string>) {
      const existing = state.items.find(
        (item) => item.productId === action.payload
      );
      if (existing) {
        existing.quantity += 1;
      }
    },

    decrementQuantity(state, action: PayloadAction<string>) {
      const index = state.items.findIndex(
        (item) => item.productId === action.payload
      );
      const existing = index !== -1 ? state.items[index] : undefined;
      if (!existing) {
        return;
      }

      if (existing.quantity <= 1) {
        state.items.splice(index, 1);
        delete state.resolvedProducts[action.payload];
      } else {
        existing.quantity -= 1;
      }
    },

    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload
      );
      delete state.resolvedProducts[action.payload];
    },

    clearCart(state) {
      state.items = [];
      state.resolvedProducts = {};
      state.resolveStatus = "idle";
      state.resolveError = null;
    },

    setCartItems(state, action: PayloadAction<CartItem[]>) {
      state.items = normalizeCartItems(action.payload);
      state.resolveError = null;
      if (state.items.length === 0) {
        state.resolvedProducts = {};
        state.resolveStatus = "idle";
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(resolveCartProducts.pending, (state) => {
        state.resolveStatus = "loading";
        state.resolveError = null;
      })
      .addCase(resolveCartProducts.fulfilled, (state, action) => {
        state.resolveStatus = "succeeded";
        state.resolveError = null;

        const { requestedIds, products } = action.payload;
        const resolvedMap: Record<string, Product> = {
          ...state.resolvedProducts,
        };
        const returnedIds = new Set<string>();

        for (const product of products) {
          resolvedMap[product.id] = product;
          returnedIds.add(product.id);
        }

        // Prune IDs that were explicitly requested and no longer exist in backend
        const missingIds = new Set(
          requestedIds.filter((id) => !returnedIds.has(id))
        );
        if (missingIds.size > 0) {
          state.items = state.items.filter(
            (item) => !missingIds.has(item.productId)
          );
          for (const missingId of missingIds) {
            delete resolvedMap[missingId];
          }
        }

        state.resolvedProducts = resolvedMap;
      })
      .addCase(resolveCartProducts.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.resolveStatus = "failed";
        state.resolveError =
          action.payload ?? "Unable to load cart product details.";
      });
  },
});

export const {
  addToCart,
  incrementQuantity,
  decrementQuantity,
  removeFromCart,
  clearCart,
  setCartItems,
} = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartItemQuantity = (state: RootState, productId: string) =>
  state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;
export const selectCartResolvedProducts = (state: RootState) =>
  state.cart.resolvedProducts;
export const selectCartResolveStatus = (state: RootState) =>
  state.cart.resolveStatus;
export const selectCartLoading = (state: RootState) =>
  state.cart.resolveStatus === "loading";
export const selectCartError = (state: RootState) => state.cart.resolveError;

export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartSubtotal = createSelector(
  [selectCartItems, selectCartResolvedProducts],
  (items, resolvedProducts) =>
    items.reduce((total, item) => {
      const product = resolvedProducts[item.productId];
      return product ? total + product.price * item.quantity : total;
    }, 0)
);

export const selectCartPricing = createSelector(
  [selectCartSubtotal],
  (subtotal) => calculateOrderPricing(subtotal, "standard")
);

export const selectCartTax = createSelector(
  [selectCartPricing],
  (pricing) => pricing.tax
);

export const selectCartDeliveryCharge = createSelector(
  [selectCartPricing],
  (pricing) => pricing.deliveryCharge
);

export const selectCartTotal = createSelector(
  [selectCartPricing],
  (pricing) => pricing.total
);

export default cartSlice.reducer;
