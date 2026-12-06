import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectIsAuthenticated } from "../store/slices/authSlice";
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  resolveCartProducts,
  selectCartError,
  selectCartItemCount,
  selectCartItems,
  selectCartLoading,
  selectCartPricing,
  selectCartResolvedProducts,
} from "../store/slices/cartSlice";
import { Loader } from "../components/common/Loader";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { CartItem } from "../components/cart/CartItem";
import { CartSummary } from "../components/cart/CartSummary";

export function CartPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const items = useAppSelector(selectCartItems);
  const resolvedProducts = useAppSelector(selectCartResolvedProducts);
  const itemCount = useAppSelector(selectCartItemCount);
  const pricing = useAppSelector(selectCartPricing);
  const isLoading = useAppSelector(selectCartLoading);
  const error = useAppSelector(selectCartError);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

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

  const resolvedEntries = useMemo(
    () =>
      items
        .map((item) => ({
          item,
          product: resolvedProducts[item.productId],
        }))
        .filter(
          (
            entry
          ): entry is {
            item: (typeof items)[number];
            product: NonNullable<typeof entry.product>;
          } => Boolean(entry.product)
        ),
    [items, resolvedProducts]
  );

  const handleCheckout = () => {
    if (itemCount === 0) {
      return;
    }

    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: { pathname: "/checkout" },
          notice:
            "Please sign in to proceed with checkout. Your cart items are saved.",
        },
      });
      return;
    }

    navigate("/checkout");
  };

  const handleConfirmClearCart = () => {
    dispatch(clearCart());
    setIsClearConfirmOpen(false);
    toast.success("Your cart has been cleared");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Your Selection
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Shopping Cart
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              className="text-xs"
              aria-hidden="true"
            />
            <span>Continue Shopping</span>
          </Link>

          {items.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsClearConfirmOpen(true)}
              className="text-error hover:border-error hover:bg-error/10"
            >
              <FontAwesomeIcon icon={faTrashCan} aria-hidden="true" />
              <span>Clear Cart</span>
            </Button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl rounded-xl border border-border bg-surface px-6 py-12 text-center">
          <svg
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
            className="mx-auto h-24 w-24 text-secondary"
          >
            <circle
              cx="60"
              cy="60"
              r="52"
              className="fill-background stroke-border"
              strokeWidth="2"
            />
            <path
              d="M36 44h52l-6 34H42l-6-34Z"
              className="stroke-primary"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M48 44v-6a12 12 0 0 1 24 0v6"
              className="stroke-primary"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="80" cy="40" r="10" className="fill-brand/15 stroke-brand" strokeWidth="2" />
            <path
              d="M77 40h6M80 37v6"
              className="stroke-brand"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <h2 className="mt-4 font-heading text-xl font-bold text-primary">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-secondary">
            Explore our hardware catalogue to add keyboards, mice, audio gear,
            and accessories to your cart.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-button-text transition-colors hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {isLoading && resolvedEntries.length === 0 && (
              <Loader message="Loading your cart..." />
            )}

            {!isLoading && error && resolvedEntries.length === 0 && (
              <ErrorState
                title="Could not load cart items"
                message={error}
                onRetry={() => {
                  void fetchCartDetails();
                }}
              />
            )}

            {resolvedEntries.length > 0 && (
              <div className="space-y-4">
                {resolvedEntries.map(({ item, product }) => (
                  <CartItem
                    key={item.productId}
                    product={product}
                    quantity={item.quantity}
                    onIncrement={() =>
                      dispatch(incrementQuantity(item.productId))
                    }
                    onDecrement={() =>
                      dispatch(decrementQuantity(item.productId))
                    }
                    onRemove={() => dispatch(removeFromCart(item.productId))}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <CartSummary
              itemCount={itemCount}
              subtotal={pricing.subtotal}
              tax={pricing.tax}
              deliveryCharge={pricing.deliveryCharge}
              total={pricing.total}
              isAuthenticated={isAuthenticated}
              isResolving={isLoading}
              onCheckout={handleCheckout}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={isClearConfirmOpen}
        title="Clear shopping cart?"
        message="All items currently in your cart will be removed. You can add them back anytime from the shop."
        confirmLabel="Clear Cart"
        cancelLabel="Cancel"
        onConfirm={handleConfirmClearCart}
        onCancel={() => setIsClearConfirmOpen(false)}
      />
    </div>
  );
}
