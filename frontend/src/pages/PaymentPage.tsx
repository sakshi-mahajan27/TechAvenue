import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBuildingColumns,
  faCircleCheck,
  faCircleExclamation,
  faCreditCard,
  faLock,
  faMobileScreenButton,
  faMoneyBillWave,
} from "@fortawesome/free-solid-svg-icons";
import type { AddressInput, PaymentMethod } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearCart,
  resolveCartProducts,
  selectCartError,
  selectCartItemCount,
  selectCartItems,
  selectCartLoading,
  selectCartPricing,
  selectCartResolvedProducts,
} from "../store/slices/cartSlice";
import * as orderService from "../services/orderService";
import { getApiErrorMessage } from "../utils/errorHandler";
import { formatCurrency } from "../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../utils/productImage";
import { Button } from "../components/common/Button";
import { Loader } from "../components/common/Loader";
import { ErrorState } from "../components/common/ErrorState";

interface PaymentLocationState {
  address?: AddressInput;
}

const PAYMENT_OPTIONS = [
  {
    id: "upi",
    label: "UPI",
    description: "Pay with Google Pay, PhonePe, or any UPI app",
    icon: faMobileScreenButton,
    enabled: false,
  },
  {
    id: "card",
    label: "Credit / Debit Card",
    description: "Visa, Mastercard, and RuPay cards",
    icon: faCreditCard,
    enabled: false,
  },
  {
    id: "netbanking",
    label: "Net Banking",
    description: "Pay online through your bank account",
    icon: faBuildingColumns,
    enabled: false,
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in cash when your order is delivered",
    icon: faMoneyBillWave,
    enabled: true,
  },
] as const;

export function PaymentPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const address = (location.state as PaymentLocationState | null)?.address;

  const items = useAppSelector(selectCartItems);
  const resolvedProducts = useAppSelector(selectCartResolvedProducts);
  const itemCount = useAppSelector(selectCartItemCount);
  const pricing = useAppSelector(selectCartPricing);
  const isLoadingProducts = useAppSelector(selectCartLoading);
  const productsError = useAppSelector(selectCartError);

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const orderPlacedRef = useRef(false);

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

  if (!address && !orderPlacedRef.current) {
    return <Navigate to="/checkout" replace />;
  }

  if (items.length === 0 && !orderPlacedRef.current) {
    return <Navigate to="/cart" replace />;
  }

  const handleSelectOption = (option: (typeof PAYMENT_OPTIONS)[number]) => {
    if (!option.enabled) {
      toast.error("Service is unavailable. Try another payment option.", {
        id: "payment-unavailable",
      });
      return;
    }

    setSubmitError(null);
    setSelectedMethod("cod");
  };

  const handlePlaceOrder = async () => {
    if (
      !address ||
      selectedMethod !== "cod" ||
      items.length === 0 ||
      submittingRef.current
    ) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const order = await orderService.placeOrder({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        address,
        deliveryMethod: "standard",
        paymentMethod: "cod",
      });

      orderPlacedRef.current = true;
      dispatch(clearCart());
      toast.success("Your order has been placed");
      navigate(`/orders/${encodeURIComponent(order.id)}`, {
        replace: true,
        state: { order },
      });
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Unable to place your order. Please try again."
      );
      setSubmitError(errorMessage);
      toast.error(errorMessage, { id: "order-place-error" });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Checkout &middot; Step 2 of 2
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Payment Method
          </h1>
        </div>

        <Link
          to="/checkout"
          state={{ address }}
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="text-xs"
            aria-hidden="true"
          />
          <span>Back to Shipping Address</span>
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {address && (
            <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading text-base font-bold text-primary">
                    Delivering To
                  </h2>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {address.fullName} &middot; {address.phone}
                  </p>
                  <p className="mt-0.5 text-sm text-secondary">
                    {address.addressLine1}
                    {address.addressLine2 ? `, ${address.addressLine2}` : ""},{" "}
                    {address.city}, {address.state} {address.postalCode},{" "}
                    {address.country}
                  </p>
                </div>

                <Link
                  to="/checkout"
                  state={{ address }}
                  className="shrink-0 text-sm font-medium text-accent hover:underline"
                >
                  Edit
                </Link>
              </div>
            </section>
          )}

          <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold text-primary">
              Select Payment Method
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Choose how you would like to pay for your order.
            </p>

            {submitError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-3.5 py-3 text-sm text-error"
              >
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Payment options">
              {PAYMENT_OPTIONS.map((option) => {
                const isSelected = option.id === selectedMethod;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-disabled={!option.enabled}
                    onClick={() => handleSelectOption(option)}
                    className={[
                      "flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                      option.enabled
                        ? isSelected
                          ? "border-brand bg-brand/5"
                          : "border-border bg-background hover:border-primary"
                        : "cursor-not-allowed border-border bg-background/60 opacity-65",
                    ].join(" ")}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={[
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                          isSelected
                            ? "border-brand bg-brand text-button-text"
                            : "border-border bg-surface text-primary",
                        ].join(" ")}
                      >
                        <FontAwesomeIcon icon={option.icon} aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-heading text-sm font-semibold text-primary sm:text-base">
                          {option.label}
                        </p>
                        <p className="mt-0.5 text-xs text-secondary sm:text-sm">
                          {option.description}
                        </p>
                      </div>
                    </div>

                    {option.enabled ? (
                      <span
                        className={[
                          "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                          isSelected
                            ? "bg-brand text-button-text"
                            : "border border-border bg-surface text-primary",
                        ].join(" ")}
                      >
                        {isSelected && (
                          <FontAwesomeIcon
                            icon={faCircleCheck}
                            aria-hidden="true"
                          />
                        )}
                        <span>{isSelected ? "Selected" : "Available"}</span>
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-secondary">
                        Unavailable
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 lg:sticky lg:top-6">
            <h2 className="font-heading text-lg font-bold text-primary">
              Order Summary
            </h2>

            {isLoadingProducts && resolvedEntries.length === 0 && (
              <div className="mt-4">
                <Loader message="Verifying item prices..." />
              </div>
            )}

            {!isLoadingProducts &&
              productsError &&
              resolvedEntries.length === 0 && (
                <div className="mt-4">
                  <ErrorState
                    title="Could not load cart items"
                    message={productsError}
                    onRetry={() => {
                      void fetchCartDetails();
                    }}
                  />
                </div>
              )}

            {resolvedEntries.length > 0 && (
              <ul className="mt-5 divide-y divide-border border-y border-border">
                {resolvedEntries.map(({ item, product }) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={getPrimaryProductImage(product.images)}
                        alt={product.name}
                        onError={handleProductImageError}
                        className="h-12 w-12 shrink-0 rounded-lg border border-border bg-background object-contain p-1"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-primary">
                          {product.name}
                        </p>
                        <p className="text-xs text-secondary">
                          Qty: {item.quantity} &times;{" "}
                          {formatCurrency(product.price)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-primary">
                      {formatCurrency(product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <dl className="mt-5 space-y-3 border-b border-border pb-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">
                  Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                </dt>
                <dd className="font-medium text-primary">
                  {formatCurrency(pricing.subtotal)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Tax (10%)</dt>
                <dd className="font-medium text-primary">
                  {formatCurrency(pricing.tax)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Delivery (Standard)</dt>
                <dd className="font-medium text-primary">
                  {pricing.deliveryCharge === 0
                    ? "Free"
                    : formatCurrency(pricing.deliveryCharge)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <span className="font-heading text-base font-semibold text-primary">
                Total
              </span>
              <span className="font-heading text-xl font-bold text-primary">
                {formatCurrency(pricing.total)}
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                disabled={
                  selectedMethod !== "cod" ||
                  isSubmitting ||
                  isLoadingProducts ||
                  resolvedEntries.length === 0
                }
                onClick={() => void handlePlaceOrder()}
              >
                <FontAwesomeIcon icon={faLock} aria-hidden="true" />
                <span>
                  {isSubmitting ? "Placing Order..." : "Place Order"}
                </span>
              </Button>

              {selectedMethod !== "cod" && (
                <p className="text-center text-xs text-secondary">
                  Select Cash on Delivery to confirm and place your order.
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
