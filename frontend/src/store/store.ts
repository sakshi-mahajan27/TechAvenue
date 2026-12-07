import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import authReducer, {
  forceClearSession,
  loginUser,
  logoutUser,
  restoreSession,
} from "./slices/authSlice";
import cartReducer, {
  addToCart,
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  resolveCartProducts,
  setCartItems,
} from "./slices/cartSlice";
import productReducer, {
  loadProductById,
  loadProducts,
} from "./slices/productSlice";
import checkoutReducer, { resetCheckout } from "./slices/checkoutSlice";
import themeReducer, { setTheme, toggleTheme } from "./slices/themeSlice";
import { setUnauthorizedHandler } from "../services/api";
import {
  mergeCartItems,
  readCartFromStorage,
  removeCartFromStorage,
  writeCartToStorage,
  writeThemeToStorage,
  type ThemeMode,
} from "../utils/storage";

// Central Redux store; listener middleware handles LocalStorage, DOM theme, and toast side effects outside reducers.
const cartPersistenceMiddleware = createListenerMiddleware();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    checkout: checkoutReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(cartPersistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Persist cart mutations to LocalStorage outside reducers using active user or guest key
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(
    addToCart,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
    resolveCartProducts.fulfilled
  ),
  effect: (action, listenerApi) => {
    const prevState = listenerApi.getOriginalState() as RootState;
    const state = listenerApi.getState() as RootState;
    const userId = state.auth.user?.id ?? null;
    writeCartToStorage(state.cart.items, userId);

    if (addToCart.match(action) && action.payload.productId.trim()) {
      toast.success("Item added to cart successfully.");
      return;
    }

    if (removeFromCart.match(action)) {
      toast.success("Item removed");
      return;
    }

    if (
      decrementQuantity.match(action) &&
      prevState.cart.items.length > state.cart.items.length
    ) {
      toast.success("Item removed");
    }
  },
});

// Notify once when non-aborted catalog/cart API calls fail
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(
    loadProducts.rejected,
    loadProductById.rejected,
    resolveCartProducts.rejected
  ),
  effect: (action) => {
    if (
      !loadProducts.rejected.match(action) &&
      !loadProductById.rejected.match(action) &&
      !resolveCartProducts.rejected.match(action)
    ) {
      return;
    }
    if (action.meta.aborted) {
      return;
    }
    const message =
      typeof action.payload === "string"
        ? action.payload
        : "Unable to complete request";
    toast.error(message, { id: "api-fetch-error" });
  },
});

// Merge guest cart into user-scoped storage when session starts or restores
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(restoreSession.fulfilled, loginUser.fulfilled),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    const user = state.auth.user;
    if (!user) {
      return;
    }

    const userCart = readCartFromStorage(user.id);
    const guestCart = readCartFromStorage(null);
    const mergedCart = mergeCartItems(userCart, guestCart);

    writeCartToStorage(mergedCart, user.id);
    if (guestCart.length > 0) {
      removeCartFromStorage(null);
    }

    listenerApi.dispatch(setCartItems(mergedCart));
  },
});

// Switch back to guest cart on logout or unauthorized session expiry, preserving user storage
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(logoutUser.fulfilled, forceClearSession),
  effect: (_action, listenerApi) => {
    const guestCart = readCartFromStorage(null);
    listenerApi.dispatch(setCartItems(guestCart));
    listenerApi.dispatch(resetCheckout());
  },
});

function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", mode === "dark");
  }
}

applyThemeToDocument(store.getState().theme.mode);

// Persist theme changes outside reducers and sync root <html> dark class
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(setTheme, toggleTheme),
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    const mode = state.theme.mode;
    applyThemeToDocument(mode);
    writeThemeToStorage(mode);
  },
});

setUnauthorizedHandler(() => {
  store.dispatch(forceClearSession());
});
