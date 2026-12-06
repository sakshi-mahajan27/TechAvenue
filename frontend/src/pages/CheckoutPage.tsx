import { useCallback, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faBagShopping,
  faTruck,
} from "@fortawesome/free-solid-svg-icons";
import { addressSchema, type AddressInput } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectAuthUser } from "../store/slices/authSlice";
import {
  resolveCartProducts,
  selectCartError,
  selectCartItemCount,
  selectCartItems,
  selectCartLoading,
  selectCartPricing,
  selectCartResolvedProducts,
} from "../store/slices/cartSlice";
import { formatCurrency } from "../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../utils/productImage";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import { Loader } from "../components/common/Loader";
import { ErrorState } from "../components/common/ErrorState";

interface CheckoutLocationState {
  address?: AddressInput;
}

export function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const returnedAddress = (location.state as CheckoutLocationState | null)
    ?.address;

  const user = useAppSelector(selectAuthUser);
  const items = useAppSelector(selectCartItems);
  const resolvedProducts = useAppSelector(selectCartResolvedProducts);
  const itemCount = useAppSelector(selectCartItemCount);
  const pricing = useAppSelector(selectCartPricing);
  const isLoadingProducts = useAppSelector(selectCartLoading);
  const productsError = useAppSelector(selectCartError);

  const defaultValues = useMemo<AddressInput>(
    () =>
      returnedAddress ?? {
        fullName: user ? `${user.firstName} ${user.lastName}`.trim() : "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        addressLine1: "",
        addressLine2: "",
        landmark: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India",
      },
    [returnedAddress, user]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues,
  });

  useEffect(() => {
    if ((returnedAddress || user) && !isDirty) {
      reset(defaultValues);
    }
  }, [returnedAddress, user, isDirty, reset, defaultValues]);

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

  const onSubmit = (addressValues: AddressInput) => {
    if (items.length === 0) {
      return;
    }

    navigate("/checkout/payment", {
      state: { address: addressValues },
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Checkout &middot; Step 1 of 2
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Shipping Address
          </h1>
        </div>

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="text-xs"
            aria-hidden="true"
          />
          <span>Back to Cart</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl rounded-xl border border-border bg-surface px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background text-secondary">
            <FontAwesomeIcon icon={faBagShopping} aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-xl font-bold text-primary">
            Your cart is empty
          </h2>
          <p className="mt-2 text-sm text-secondary">
            Add items to your cart before proceeding to checkout.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-button-text transition-colors hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          noValidate
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-primary">
                Delivery Address
              </h2>
              <p className="mt-1 text-sm text-secondary">
                Enter your shipping details to continue to payment.
              </p>

              <div className="mt-6 space-y-5">
                <Input
                  label="Full Name"
                  type="text"
                  autoComplete="name"
                  placeholder="Demo User"
                  required
                  error={errors.fullName?.message}
                  {...register("fullName")}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    placeholder="demo@example.com"
                    required
                    error={errors.email?.message}
                    {...register("email")}
                  />

                  <Input
                    label="Phone Number"
                    type="tel"
                    autoComplete="tel"
                    placeholder="9876543210"
                    required
                    error={errors.phone?.message}
                    {...register("phone")}
                  />
                </div>

                <Input
                  label="Address Line 1"
                  type="text"
                  autoComplete="address-line1"
                  placeholder="House/Flat No., Building, Street"
                  required
                  error={errors.addressLine1?.message}
                  {...register("addressLine1")}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    label="Address Line 2"
                    type="text"
                    autoComplete="address-line2"
                    placeholder="Apartment, Area (optional)"
                    error={errors.addressLine2?.message}
                    {...register("addressLine2")}
                  />

                  <Input
                    label="Landmark"
                    type="text"
                    placeholder="Nearby landmark (optional)"
                    error={errors.landmark?.message}
                    {...register("landmark")}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    label="City"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="Pune"
                    required
                    error={errors.city?.message}
                    {...register("city")}
                  />

                  <Input
                    label="State"
                    type="text"
                    autoComplete="address-level1"
                    placeholder="Maharashtra"
                    required
                    error={errors.state?.message}
                    {...register("state")}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    label="PIN Code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    placeholder="411044"
                    required
                    error={errors.postalCode?.message}
                    {...register("postalCode")}
                  />

                  <Input
                    label="Country"
                    type="text"
                    autoComplete="country-name"
                    required
                    error={errors.country?.message}
                    {...register("country")}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent">
                    <FontAwesomeIcon icon={faTruck} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-primary">
                      Standard Delivery
                    </h3>
                    <p className="mt-0.5 text-sm text-secondary">
                      Estimated delivery within 5 calendar days (Free on orders
                      of {formatCurrency(5000)} or more).
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-heading text-sm font-bold text-primary">
                  {pricing.deliveryCharge === 0
                    ? "Free"
                    : formatCurrency(pricing.deliveryCharge)}
                </span>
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

              <div className="mt-6">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={
                    isSubmitting ||
                    isLoadingProducts ||
                    resolvedEntries.length === 0
                  }
                >
                  <span>Continue to Payment</span>
                  <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
