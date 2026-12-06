import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";

export type ToastVariant = "success" | "error";

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

export interface ShowToastPayload {
  message: string;
  variant?: ToastVariant;
}

export interface ToastState {
  items: ToastItem[];
}

const initialState: ToastState = {
  items: [],
};

const MAX_VISIBLE_TOASTS = 3;

const toastSlice = createSlice({
  name: "toast",
  initialState,
  reducers: {
    showToast(state, action: PayloadAction<ShowToastPayload>) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.items.push({
        id,
        message: action.payload.message,
        variant: action.payload.variant ?? "success",
      });

      if (state.items.length > MAX_VISIBLE_TOASTS) {
        state.items = state.items.slice(-MAX_VISIBLE_TOASTS);
      }
    },

    dismissToast(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { showToast, dismissToast } = toastSlice.actions;

export const selectToasts = (state: RootState) => state.toast.items;

export default toastSlice.reducer;
