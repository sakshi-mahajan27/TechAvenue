import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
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
import {
  calculateOrderPricing,
  DELIVERY_OPTION_META,
  type PaymentMethod,
} from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearCart,
  resolveCartProducts,
  selectCartError,
  selectCartItemCount,
  selectCartItems,
  selectCartLoading,
  selectCartResolvedProducts,
  selectCartSubtotal,
} from "../store/slices/cartSlice";
import {
  resetCheckout,
  selectCheckoutAddress,
  selectCheckoutAddressValidated,
  selectCheckoutDeliveryConfirmed,
  selectCheckoutDeliveryMethod,
} from "../store/slices/checkoutSlice";
import * as orderService from "../services/orderService";
import { getApiErrorMessage } from "../utils/errorHandler";
import { Button } from "../components/common/Button";
import { CheckoutStepper } from "../components/checkout/CheckoutStepper";
import { CheckoutOrderSummary } from "../components/checkout/CheckoutOrderSummary";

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

  const address = useAppSelector(selectCheckoutAddress);
  const addressValidated = useAppSelector(selectCheckoutAddressValidated);
  const deliveryConfirmed = useAppSelector(selectCheckoutDeliveryConfirmed);
  const deliveryMethod = useAppSelector(selectCheckoutDeliveryMethod);

  const items = useAppSelector(selectCartItems);
  const resolvedProducts = useAppSelector(selectCartResolvedProducts);
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);
  const isLoadingProducts = useAppSelector(selectCartLoading);
  const productsError = useAppSelector(selectCartError);

  const pricing = useMemo(
    () => calculateOrderPricing(subtotal, deliveryMethod),
    [subtotal, deliveryMethod]
  );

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

  if (items.length === 0 && !orderPlacedRef.current) {
    return <Navigate to="/cart" replace />;
  }

  if ((!addressValidated || !address) && !orderPlacedRef.current) {
    return <Navigate to="/checkout" replace />;
  }

  if (!deliveryConfirmed && !orderPlacedRef.current) {
    return <Navigate to="/checkout/delivery" replace />;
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
        deliveryMethod,
        paymentMethod: "cod",
      });

      orderPlacedRef.current = true;
      dispatch(clearCart());
      dispatch(resetCheckout());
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
            Checkout &middot; Step 3 of 3
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Payment Method
          </h1>
        </div>

        <Link
          to="/checkout/delivery"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="text-xs"
            aria-hidden="true"
          />
          <span>Back to Delivery Options</span>
        </Link>
      </div>

      <CheckoutStepper
        currentStep={3}
        onStepSelect={(step) => {
          if (step === 1) {
            navigate("/checkout");
          } else if (step === 2) {
            navigate("/checkout/delivery");
          }
        }}
      />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {address && (
            <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading text-base font-bold text-primary">
                    Delivering To &middot;{" "}
                    {DELIVERY_OPTION_META[deliveryMethod].label} (
                    {DELIVERY_OPTION_META[deliveryMethod].estimatedWindow})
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

                <div className="flex shrink-0 flex-col items-end gap-1 text-sm font-medium">
                  <Link
                    to="/checkout"
                    className="text-accent hover:underline"
                  >
                    Edit Address
                  </Link>
                  <Link
                    to="/checkout/delivery"
                    className="text-accent hover:underline"
                  >
                    Change Delivery
                  </Link>
                </div>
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

            <div
              className="mt-6 space-y-3"
              role="radiogroup"
              aria-label="Payment options"
            >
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
          <CheckoutOrderSummary
            entries={resolvedEntries}
            itemCount={itemCount}
            pricing={pricing}
            deliveryMethod={deliveryMethod}
            isLoadingProducts={isLoadingProducts}
            productsError={productsError}
            onRetryProducts={() => void fetchCartDetails()}
            actions={
              <>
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

                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={() => navigate("/checkout/delivery")}
                >
                  <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
                  <span>Back to Delivery Options</span>
                </Button>
              </>
            }
          />
        </aside>
      </div>
    </div>
  );
}
