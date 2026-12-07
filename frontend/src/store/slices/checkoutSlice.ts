import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AddressInput, DeliveryMethod } from "@techavenue/shared";
import type { RootState } from "../store";

export interface CheckoutState {
  address: AddressInput | null;
  deliveryMethod: DeliveryMethod;
  addressValidated: boolean;
  deliveryConfirmed: boolean;
}

const initialState: CheckoutState = {
  address: null,
  deliveryMethod: "standard",
  addressValidated: false,
  deliveryConfirmed: false,
};

// Holds validated checkout step state so Delivery and Payment steps can enforce route guards.
const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
// Stores validated shipping address and marks step 1 complete
    setCheckoutAddress(state, action: PayloadAction<AddressInput>) {
      state.address = action.payload;
      state.addressValidated = true;
    },

    setCheckoutDeliveryMethod(state, action: PayloadAction<DeliveryMethod>) {
      state.deliveryMethod = action.payload;
    },

    // Step 2 can only be confirmed after step 1 address validation succeeded
    confirmCheckoutDelivery(state) {
      if (state.addressValidated) {
        state.deliveryConfirmed = true;
      }
    },

    resetCheckout(state) {
      state.address = null;
      state.deliveryMethod = "standard";
      state.addressValidated = false;
      state.deliveryConfirmed = false;
    },
  },
});

export const {
  setCheckoutAddress,
  setCheckoutDeliveryMethod,
  confirmCheckoutDelivery,
  resetCheckout,
} = checkoutSlice.actions;

export const selectCheckoutAddress = (state: RootState) =>
  state.checkout.address;
export const selectCheckoutDeliveryMethod = (state: RootState) =>
  state.checkout.deliveryMethod;
export const selectCheckoutAddressValidated = (state: RootState) =>
  state.checkout.addressValidated;
export const selectCheckoutDeliveryConfirmed = (state: RootState) =>
  state.checkout.deliveryConfirmed;

export default checkoutSlice.reducer;
