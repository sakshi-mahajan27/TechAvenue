import type { CartItem } from "@techavenue/shared";

export const CART_STORAGE_PREFIX = "store:cart:v1";
const GUEST_CART_KEY = `${CART_STORAGE_PREFIX}:guest`;

function canUseLocalStorage(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

/**
 * Builds the LocalStorage key for the active user or guest session.
 */
export function getCartStorageKey(userId?: string | null): string {
  const normalizedId = typeof userId === "string" ? userId.trim() : "";
  return normalizedId
    ? `${CART_STORAGE_PREFIX}:${normalizedId}`
    : GUEST_CART_KEY;
}

/**
 * Validates and normalizes untrusted parsed JSON into deduplicated cart items.
 */
export function normalizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const quantityById = new Map<string, number>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const record = entry as Record<string, unknown>;
    const productId =
      typeof record.productId === "string" ? record.productId.trim() : "";
    const quantity = Number(record.quantity);

    if (!productId || !Number.isFinite(quantity)) {
      continue;
    }

    const normalizedQty = Math.floor(quantity);
    if (normalizedQty < 1) {
      continue;
    }

    quantityById.set(
      productId,
      (quantityById.get(productId) ?? 0) + normalizedQty
    );
  }

  return Array.from(quantityById.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

/**
 * Reads cart items from LocalStorage safely, returning an empty array on missing or malformed data.
 */
export function readCartFromStorage(userId?: string | null): CartItem[] {
  if (!canUseLocalStorage()) {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(getCartStorageKey(userId));
    if (!rawValue) {
      return [];
    }
    return normalizeCartItems(JSON.parse(rawValue));
  } catch {
    return [];
  }
}

/**
 * Persists cart items to LocalStorage under the user-scoped or guest key.
 */
export function writeCartToStorage(
  items: readonly CartItem[],
  userId?: string | null
): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(
      getCartStorageKey(userId),
      JSON.stringify(normalizeCartItems(items))
    );
  } catch {
    // Ignore storage quota or private browsing write restrictions
  }
}

/**
 * Removes stored cart items for the specified user or guest session.
 */
export function removeCartFromStorage(userId?: string | null): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(getCartStorageKey(userId));
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Merges two cart arrays by summing quantities for matching product IDs.
 */
export function mergeCartItems(
  primary: readonly CartItem[],
  secondary: readonly CartItem[]
): CartItem[] {
  return normalizeCartItems([...primary, ...secondary]);
}

export type ThemeMode = "light" | "dark";
export const THEME_STORAGE_KEY = "store:theme:v1";

export function readThemeFromStorage(): ThemeMode {
  if (!canUseLocalStorage()) {
    return "light";
  }

  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function writeThemeToStorage(mode: ThemeMode): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}
