import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";
import authReducer, {
  forceClearSession,
  loginUser,
  logoutUser,
  registerUser,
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
import productReducer from "./slices/productSlice";
import toastReducer, { showToast } from "./slices/toastSlice";
import { setUnauthorizedHandler } from "../services/api";
import {
  mergeCartItems,
  readCartFromStorage,
  removeCartFromStorage,
  writeCartToStorage,
} from "../utils/storage";

const cartPersistenceMiddleware = createListenerMiddleware();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    toast: toastReducer,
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
    const state = listenerApi.getState() as RootState;
    const userId = state.auth.user?.id ?? null;
    writeCartToStorage(state.cart.items, userId);

    if (addToCart.match(action) && action.payload.productId.trim()) {
      listenerApi.dispatch(
        showToast({
          message: "Item added to cart successfully.",
          variant: "success",
        })
      );
    }
  },
});

// Merge guest cart into user-scoped storage when session starts or restores
cartPersistenceMiddleware.startListening({
  matcher: isAnyOf(
    restoreSession.fulfilled,
    loginUser.fulfilled,
    registerUser.fulfilled
  ),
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
  },
});

setUnauthorizedHandler(() => {
  store.dispatch(forceClearSession());
});
