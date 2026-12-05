import { configureStore } from "@reduxjs/toolkit";
import authReducer, { forceClearSession } from "./slices/authSlice";
import productReducer from "./slices/productSlice";
import { setUnauthorizedHandler } from "../services/api";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
  },
});

setUnauthorizedHandler(() => {
  store.dispatch(forceClearSession());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
