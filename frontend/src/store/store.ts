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
  syncCartWithCatalogue,
} from "./slices/cartSlice";
import productReducer, {
  loadProductById,
  loadProducts,
} from "./slices/productSlice";
import checkoutReducer, { resetCheckout } from "./slices/checkoutSlice";
import themeReducer, { setTheme, toggleTheme } from "./slices/themeSlice";
import { setUnauthorizedHandler } from "../services/api";
import {
  clearCartStorage,
  readCartFromStorage,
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

// Persist active cart changes to the single techavenue_cart LocalStorage key
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(
    addToCart,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
    syncCartWithCatalogue
  ),
  effect: (action, listenerApi) => {
    const prevState = listenerApi.getOriginalState() as RootState;
    const state = listenerApi.getState() as RootState;
    const userId = state.auth.user?.id ?? null;

    if (clearCart.match(action)) {
      if (userId) {
        writeCartToStorage([], userId);
      } else {
        clearCartStorage();
      }
      return;
    }

    writeCartToStorage(state.cart.items, userId);

    if (addToCart.match(action) && action.payload.product.id.trim()) {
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

// Notify once when catalogue or product detail requests fail
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(loadProducts.rejected, loadProductById.rejected),
  effect: (action) => {
    if (
      !loadProducts.rejected.match(action) &&
      !loadProductById.rejected.match(action)
    ) {
      return;
    }
    const message =
      typeof action.payload === "string"
        ? action.payload
        : "Unable to complete request";
    toast.error(message, { id: "api-fetch-error" });
  },
});

// Preserve guest/matching cart on session restore while blocking expired or cross-account carts
cartPersistenceMiddleware.startListening({
  matcher: restoreSession.fulfilled.match,
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    const user = state.auth.user;
    const stored = readCartFromStorage();

    if (!user) {
      if (stored.ownerId !== null) {
        listenerApi.dispatch(clearCart());
        clearCartStorage();
      }
      return;
    }

    if (stored.ownerId !== null && stored.ownerId !== user.id) {
      listenerApi.dispatch(clearCart());
      writeCartToStorage([], user.id);
      return;
    }

    if (stored.ownerId === null && state.cart.items.length > 0) {
      writeCartToStorage(state.cart.items, user.id);
    }
  },
});

// Keep active cart product snapshots aligned with authoritative prices whenever catalogue loads
cartPersistenceMiddleware.startListening({
  matcher: loadProducts.fulfilled.match,
  effect: (action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    if (state.cart.items.length > 0) {
      listenerApi.dispatch(syncCartWithCatalogue(action.payload));
    }
  },
});

// Keep guest cart on login without merging, and prevent inheriting another account's cart
cartPersistenceMiddleware.startListening({
  matcher: loginUser.fulfilled.match,
  effect: (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    const user = state.auth.user;
    if (!user) {
      return;
    }

    const stored = readCartFromStorage();
    if (stored.ownerId !== null && stored.ownerId !== user.id) {
      listenerApi.dispatch(clearCart());
      writeCartToStorage([], user.id);
      return;
    }

    writeCartToStorage(state.cart.items, user.id);
  },
});

// Clear authenticated cart and checkout state on logout or unauthorized session expiry
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(logoutUser.fulfilled, forceClearSession),
  effect: (_action, listenerApi) => {
    listenerApi.dispatch(clearCart());
    clearCartStorage();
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
