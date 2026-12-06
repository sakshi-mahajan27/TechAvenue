import { useCallback, useEffect, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { calculateOrderPricing } from "@techavenue/shared";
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
import {
  confirmCheckoutDelivery,
  selectCheckoutAddress,
  selectCheckoutAddressValidated,
  selectCheckoutDeliveryMethod,
  setCheckoutDeliveryMethod,
} from "../store/slices/checkoutSlice";
import { Button } from "../components/common/Button";
import { CheckoutStepper } from "../components/checkout/CheckoutStepper";
import { DeliveryOptions } from "../components/checkout/DeliveryOptions";
import { CheckoutOrderSummary } from "../components/checkout/CheckoutOrderSummary";

export function DeliveryPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const address = useAppSelector(selectCheckoutAddress);
  const addressValidated = useAppSelector(selectCheckoutAddressValidated);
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

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  if (!addressValidated || !address) {
    return <Navigate to="/checkout" replace />;
  }

  const handleContinueToPayment = () => {
    dispatch(confirmCheckoutDelivery());
    navigate("/checkout/payment");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Checkout &middot; Step 2 of 3
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Delivery Options
          </h1>
        </div>

        <Link
          to="/checkout"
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

      <CheckoutStepper
        currentStep={2}
        onStepSelect={(step) => {
          if (step === 1) {
            navigate("/checkout");
          }
        }}
      />

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-heading text-base font-bold text-primary">
                  Shipping Address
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
                className="shrink-0 text-sm font-medium text-accent hover:underline"
              >
                Edit
              </Link>
            </div>
          </section>

          <DeliveryOptions
            subtotal={pricing.subtotal}
            selectedMethod={deliveryMethod}
            onChange={(method) => dispatch(setCheckoutDeliveryMethod(method))}
          />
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
                  disabled={isLoadingProducts || resolvedEntries.length === 0}
                  onClick={handleContinueToPayment}
                >
                  <span>Continue to Payment</span>
                  <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={() => navigate("/checkout")}
                >
                  <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
                  <span>Back to Address</span>
                </Button>
              </>
            }
          />
        </aside>
      </div>
    </div>
  );
}
