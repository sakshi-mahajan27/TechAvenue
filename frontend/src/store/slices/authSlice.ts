// Authentication state slice: manages active user, session hydration flag, and auth thunks.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import type {
  ApiError,
  LoginInput,
  RegisterInput,
  User,
} from "@techavenue/shared";
import * as authService from "../../services/authService";
import { getApiErrorMessage } from "../../utils/errorHandler";
import type { RootState } from "../store";

type AuthStatus = "idle" | "loading" | "succeeded" | "failed";

export interface AuthActionError {
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface AuthState {
  user: User | null;
  isInitialized: boolean;
  status: AuthStatus;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isInitialized: false,
  status: "idle",
  error: null,
};

// Preserves backend field-level validation errors alongside the top-level message for RHF mapping
function extractAuthError(
  err: unknown,
  fallback: string
): AuthActionError {
  if (axios.isAxiosError<ApiError>(err)) {
    const data = err.response?.data;
    return {
      message: getApiErrorMessage(err, fallback),
      fieldErrors: data?.errors,
    };
  }
  return {
    message: getApiErrorMessage(err, fallback),
  };
}

// Restores user session from the HTTP-only cookie on initial app boot
export const restoreSession = createAsyncThunk<User | null>(
  "auth/restoreSession",
  async () => {
    try {
      return await authService.fetchCurrentUser();
    } catch {
      return null;
    }
  }
);

export const registerUser = createAsyncThunk<
  User,
  RegisterInput,
  { rejectValue: AuthActionError }
>("auth/registerUser", async (payload, { rejectWithValue }) => {
  try {
    return await authService.register(payload);
  } catch (err) {
    return rejectWithValue(
      extractAuthError(err, "Registration failed. Please try again.")
    );
  }
});

export const loginUser = createAsyncThunk<
  User,
  LoginInput,
  { rejectValue: AuthActionError }
>("auth/loginUser", async (payload, { rejectWithValue }) => {
  try {
    return await authService.login(payload);
  } catch (err) {
    return rejectWithValue(
      extractAuthError(err, "Invalid email or password.")
    );
  }
});

export const logoutUser = createAsyncThunk<void>(
  "auth/logoutUser",
  async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local auth state even if the cookie/session was already invalidated
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    // Invoked by the Axios 401 interceptor to clear expired sessions locally
    forceClearSession(state) {
      state.user = null;
      state.isInitialized = true;
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.isInitialized = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload?.message ?? "Registration failed. Please try again.";
      })
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload?.message ?? "Invalid email or password.";
      })
      .addCase(logoutUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = "idle";
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthError, forceClearSession } = authSlice.actions;

// Memoized/derived session selectors consumed by Navbar, ProtectedRoute, and auth pages
export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.user !== null;
export const selectAuthInitialized = (state: RootState) =>
  state.auth.isInitialized;
export const selectAuthLoading = (state: RootState) =>
  state.auth.status === "loading";
export const selectAuthError = (state: RootState) => state.auth.error;

export default authSlice.reducer;
