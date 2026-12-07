import { useCallback, useEffect, useMemo } from "react";
import type { CartItem, Product } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  resolveCartProducts,
  selectCartError,
  selectCartItemCount,
  selectCartItems,
  selectCartLoading,
  selectCartResolvedProducts,
  selectCartSubtotal,
} from "../store/slices/cartSlice";

export interface ResolvedCartEntry {
  item: CartItem;
  product: Product;
}

/**
 * Resolves cart item IDs into full product records and subscribes to backend updates.
 * Keys fetches by sorted product IDs so quantity adjustments do not trigger redundant requests.
 */
export function useResolvedCart() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const resolvedProducts = useAppSelector(selectCartResolvedProducts);
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);
  const isLoading = useAppSelector(selectCartLoading);
  const error = useAppSelector(selectCartError);

  const productIdsKey = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.productId)))
        .sort()
        .join(","),
    [items]
  );

  const fetchCartDetails = useCallback(() => {
    if (!productIdsKey) {
      return undefined;
    }
    return dispatch(resolveCartProducts(productIdsKey.split(",")));
  }, [dispatch, productIdsKey]);

  useEffect(() => {
    const promise = fetchCartDetails();
    return () => {
      promise?.abort();
    };
  }, [fetchCartDetails]);

  const resolvedEntries = useMemo<ResolvedCartEntry[]>(
    () =>
      items
        .map((item) => ({
          item,
          product: resolvedProducts[item.productId],
        }))
        .filter((entry): entry is ResolvedCartEntry => Boolean(entry.product)),
    [items, resolvedProducts]
  );

  return {
    items,
    resolvedEntries,
    itemCount,
    subtotal,
    isLoading,
    error,
    retryResolve: fetchCartDetails,
  };
}
