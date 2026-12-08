import type { CartItem, Product } from "@techavenue/shared";

export const CART_STORAGE_KEY = "techavenue_cart";

export interface StoredCartData {
  ownerId: string | null;
  items: CartItem[];
}

function canUseLocalStorage(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function isValidStoredProduct(raw: unknown): raw is Product {
  if (!raw || typeof raw !== "object") {
    return false;
  }

  const product = raw as Record<string, unknown>;
  return (
    typeof product.id === "string" &&
    product.id.trim().length > 0 &&
    typeof product.name === "string" &&
    typeof product.brand === "string" &&
    typeof product.category === "string" &&
    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    product.price >= 0 &&
    Array.isArray(product.images)
  );
}

/**
 * Validates and deduplicates parsed cart entries into CartItem[] with product snapshots.
 */
export function normalizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const itemById = new Map<string, CartItem>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      continue;
    }

    const record = entry as Record<string, unknown>;
    if (!isValidStoredProduct(record.product)) {
      continue;
    }

    const quantity = Number(record.quantity);
    if (!Number.isFinite(quantity)) {
      continue;
    }

    const normalizedQty = Math.floor(quantity);
    if (normalizedQty < 1) {
      continue;
    }

    const productId = record.product.id.trim();
    const existing = itemById.get(productId);
    if (existing) {
      existing.quantity += normalizedQty;
    } else {
      itemById.set(productId, {
        product: { ...record.product, id: productId },
        quantity: normalizedQty,
      });
    }
  }

  return Array.from(itemById.values());
}

/**
 * Reads the active cart and its owner identifier safely from LocalStorage.
 */
export function readCartFromStorage(): StoredCartData {
  if (!canUseLocalStorage()) {
    return { ownerId: null, items: [] };
  }

  try {
    const rawValue = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!rawValue) {
      return { ownerId: null, items: [] };
    }

    const parsed: unknown = JSON.parse(rawValue);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ownerId: null, items: [] };
    }

    const record = parsed as Record<string, unknown>;
    const ownerId =
      typeof record.ownerId === "string" && record.ownerId.trim().length > 0
        ? record.ownerId.trim()
        : null;

    return {
      ownerId,
      items: normalizeCartItems(record.items),
    };
  } catch {
    return { ownerId: null, items: [] };
  }
}

/**
 * Persists the active cart items and optional owner ID under the single techavenue_cart key.
 */
export function writeCartToStorage(
  items: readonly CartItem[],
  ownerId: string | null = null
): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    const normalizedOwner =
      typeof ownerId === "string" && ownerId.trim().length > 0
        ? ownerId.trim()
        : null;
    const payload: StoredCartData = {
      ownerId: normalizedOwner,
      items: normalizeCartItems(items),
    };
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing write restrictions
  }
}

/**
 * Removes the stored active cart from LocalStorage.
 */
export function clearCartStorage(): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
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
