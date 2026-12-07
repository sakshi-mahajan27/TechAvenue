// Product catalogue slice: manages filtered listings, category/brand metadata, and details view.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import type {
  PaginationMeta,
  Product,
  ProductCategory,
} from "@techavenue/shared";
import * as productService from "../../services/productService";
import type { ProductQueryParams } from "../../services/productService";
import { getApiErrorMessage } from "../../utils/errorHandler";
import type { RootState } from "../store";

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

export interface ProductState {
  items: Product[];
  pagination: PaginationMeta | null;
  categories: ProductCategory[];
  brands: string[];
  selectedProduct: Product | null;
  listStatus: RequestStatus;
  listError: string | null;
  currentListRequestId: string | null;
  metaStatus: RequestStatus;
  metaError: string | null;
  detailStatus: RequestStatus;
  detailError: string | null;
}

const initialState: ProductState = {
  items: [],
  pagination: null,
  categories: [],
  brands: [],
  selectedProduct: null,
  listStatus: "idle",
  listError: null,
  currentListRequestId: null,
  metaStatus: "idle",
  metaError: null,
  detailStatus: "idle",
  detailError: null,
};

export const loadProducts = createAsyncThunk<
  Awaited<ReturnType<typeof productService.fetchProducts>>,
  ProductQueryParams | undefined,
  { rejectValue: string }
>("products/loadProducts", async (filters = {}, { signal, rejectWithValue }) => {
  try {
    return await productService.fetchProducts(filters, signal);
  } catch (err) {
    if (axios.isCancel(err)) {
      throw err;
    }
    return rejectWithValue(
      getApiErrorMessage(err, "Unable to load products.")
    );
  }
});

export const loadCategories = createAsyncThunk<
  ProductCategory[],
  void,
  { rejectValue: string }
>("products/loadCategories", async (_, { signal, rejectWithValue }) => {
  try {
    return await productService.fetchCategories(signal);
  } catch (err) {
    if (axios.isCancel(err)) {
      throw err;
    }
    return rejectWithValue(
      getApiErrorMessage(err, "Unable to load categories.")
    );
  }
});

export const loadBrands = createAsyncThunk<
  string[],
  string | undefined,
  { rejectValue: string }
>("products/loadBrands", async (category, { signal, rejectWithValue }) => {
  try {
    return await productService.fetchBrands(category, signal);
  } catch (err) {
    if (axios.isCancel(err)) {
      throw err;
    }
    return rejectWithValue(getApiErrorMessage(err, "Unable to load brands."));
  }
});

export const loadProductById = createAsyncThunk<
  Product,
  string,
  { rejectValue: string }
>("products/loadProductById", async (id, { signal, rejectWithValue }) => {
  try {
    return await productService.fetchProductById(id, signal);
  } catch (err) {
    if (axios.isCancel(err)) {
      throw err;
    }
    return rejectWithValue(
      getApiErrorMessage(err, "Unable to load product details.")
    );
  }
});

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    clearSelectedProduct(state) {
      state.selectedProduct = null;
      state.detailStatus = "idle";
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state, action) => {
        state.listStatus = "loading";
        state.listError = null;
        // Track active request ID so out-of-order responses never overwrite newer results
        state.currentListRequestId = action.meta.requestId;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        if (state.currentListRequestId !== action.meta.requestId) {
          return;
        }
        state.listStatus = "succeeded";
        state.currentListRequestId = null;
        state.items = action.payload.products;
        state.pagination = action.payload.pagination;
      })
// Ignore aborted thunks so fast filter/search typing never flashes error states
      .addCase(loadProducts.rejected, (state, action) => {
        if (
          action.meta.aborted ||
          state.currentListRequestId !== action.meta.requestId
        ) {
          return;
        }
        state.listStatus = "failed";
        state.currentListRequestId = null;
        state.listError = action.payload ?? "Unable to load products.";
      })
      .addCase(loadCategories.pending, (state) => {
        state.metaStatus = "loading";
        state.metaError = null;
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.metaStatus = "succeeded";
        state.categories = action.payload;
      })
      .addCase(loadCategories.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.metaStatus = "failed";
        state.metaError = action.payload ?? "Unable to load categories.";
      })
      .addCase(loadBrands.fulfilled, (state, action) => {
        state.brands = action.payload;
      })
      .addCase(loadProductById.pending, (state) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.selectedProduct = null;
      })
      .addCase(loadProductById.fulfilled, (state, action) => {
        state.detailStatus = "succeeded";
        state.selectedProduct = action.payload;
      })
      .addCase(loadProductById.rejected, (state, action) => {
        if (action.meta.aborted) {
          return;
        }
        state.detailStatus = "failed";
        state.detailError =
          action.payload ?? "Unable to load product details.";
      });
  },
});

export const { clearSelectedProduct } = productSlice.actions;

export const selectProducts = (state: RootState) => state.products.items;
export const selectProductPagination = (state: RootState) =>
  state.products.pagination;
export const selectProductCategories = (state: RootState) =>
  state.products.categories;
export const selectProductBrands = (state: RootState) => state.products.brands;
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
