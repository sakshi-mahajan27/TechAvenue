// Product catalogue slice: loads complete catalogue once and manages client-side shop filter state.
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Product, ProductSortOption } from "@techavenue/shared";
import * as productService from "../../services/productService";
import { getApiErrorMessage } from "../../utils/errorHandler";
import type { RootState } from "../store";

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

export interface ProductFilterState {
  category: string;
  brand: string;
  minPrice?: number;
  maxPrice?: number;
  search: string;
  sort: ProductSortOption;
  page: number;
}

export interface ProductState {
  filters: ProductFilterState;
  items: Product[];
  selectedProduct: Product | null;
  listStatus: RequestStatus;
  listError: string | null;
  detailStatus: RequestStatus;
  detailError: string | null;
  currentDetailRequestId: string | null;
}

const initialFilters: ProductFilterState = {
  category: "",
  brand: "",
  minPrice: undefined,
  maxPrice: undefined,
  search: "",
  sort: "featured",
  page: 1,
};

const initialState: ProductState = {
  filters: initialFilters,
  items: [],
  selectedProduct: null,
  listStatus: "idle",
  listError: null,
  detailStatus: "idle",
  detailError: null,
  currentDetailRequestId: null,
};

// Loads the complete product catalogue once for client-side browsing across Home and Shop
export const loadProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>("products/loadProducts", async (_, { rejectWithValue }) => {
  try {
    return await productService.fetchProducts();
  } catch (err) {
    return rejectWithValue(
      getApiErrorMessage(err, "Unable to load products.")
    );
  }
});

// Loads a single product by ID for direct Product Details page navigation
export const loadProductById = createAsyncThunk<
  Product,
  string,
  { rejectValue: string }
>("products/loadProductById", async (id, { rejectWithValue }) => {
  try {
    return await productService.fetchProductById(id);
  } catch (err) {
    return rejectWithValue(
      getApiErrorMessage(err, "Unable to load product details.")
    );
  }
});

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    // Changing category resets any selected brand and returns to page 1
    setCategoryFilter(state, action: PayloadAction<string>) {
      state.filters.category = action.payload;
      state.filters.brand = "";
      state.filters.page = 1;
    },

    setBrandFilter(state, action: PayloadAction<string>) {
      state.filters.brand = action.payload;
      state.filters.page = 1;
    },

    setPriceFilter(
      state,
      action: PayloadAction<{ minPrice?: number; maxPrice?: number }>
    ) {
      state.filters.minPrice = action.payload.minPrice;
      state.filters.maxPrice = action.payload.maxPrice;
      state.filters.page = 1;
    },

    setSearchFilter(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
      state.filters.page = 1;
    },

    setSortFilter(state, action: PayloadAction<ProductSortOption>) {
      state.filters.sort = action.payload;
      state.filters.page = 1;
    },

    setPageFilter(state, action: PayloadAction<number>) {
      state.filters.page = Math.max(1, action.payload);
    },

    resetProductFilters(state) {
      state.filters = initialFilters;
    },

    clearSelectedProduct(state) {
      state.selectedProduct = null;
      state.detailStatus = "idle";
      state.detailError = null;
      state.currentDetailRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.listStatus = "loading";
        state.listError = null;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload;
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.listStatus = "failed";
        state.listError = action.payload ?? "Unable to load products.";
      })
      .addCase(loadProductById.pending, (state, action) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.selectedProduct = null;
        state.currentDetailRequestId = action.meta.requestId;
      })
      .addCase(loadProductById.fulfilled, (state, action) => {
        if (state.currentDetailRequestId !== action.meta.requestId) {
          return;
        }
        state.detailStatus = "succeeded";
        state.selectedProduct = action.payload;
      })
      .addCase(loadProductById.rejected, (state, action) => {
        if (state.currentDetailRequestId !== action.meta.requestId) {
          return;
        }
        state.detailStatus = "failed";
        state.detailError =
          action.payload ?? "Unable to load product details.";
      });
  },
});

export const {
  setCategoryFilter,
  setBrandFilter,
  setPriceFilter,
  setSearchFilter,
  setSortFilter,
  setPageFilter,
  resetProductFilters,
  clearSelectedProduct,
} = productSlice.actions;

export const selectProductFilters = (state: RootState) =>
  state.products.filters;
export const selectProducts = (state: RootState) => state.products.items;
export const selectSelectedProduct = (state: RootState) =>
  state.products.selectedProduct;
export const selectProductsListStatus = (state: RootState) =>
  state.products.listStatus;
export const selectProductsError = (state: RootState) =>
  state.products.listError;
export const selectProductDetailLoading = (state: RootState) =>
  state.products.detailStatus === "loading";
export const selectProductDetailError = (state: RootState) =>
  state.products.detailError;

export default productSlice.reducer;
