import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faBagShopping,
  faCircleCheck,
  faCircleExclamation,
  faLocationCrosshairs,
} from "@fortawesome/free-solid-svg-icons";
import {
  addressSchema,
  calculateOrderPricing,
  type AddressInput,
} from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectAuthUser } from "../store/slices/authSlice";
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
  selectCheckoutAddress,
  selectCheckoutDeliveryMethod,
  setCheckoutAddress,
} from "../store/slices/checkoutSlice";
import * as locationService from "../services/locationService";
import { getApiErrorMessage } from "../utils/errorHandler";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import { CheckoutStepper } from "../components/checkout/CheckoutStepper";
import { CheckoutOrderSummary } from "../components/checkout/CheckoutOrderSummary";

export function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector(selectAuthUser);
  const savedAddress = useAppSelector(selectCheckoutAddress);
  const deliveryMethod = useAppSelector(selectCheckoutDeliveryMethod);
  const items = useAppSelector(selectCartItems);
  const resolvedProducts = useAppSelector(selectCartResolvedProducts);
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);
  const isLoadingProducts = useAppSelector(selectCartLoading);
  const productsError = useAppSelector(selectCartError);

  const [isLocating, setIsLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<{
    tone: "success" | "warning" | "error";
    message: string;
    attribution?: string;
  } | null>(null);
  const locationAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      locationAbortRef.current?.abort();
    };
  }, []);

  const pricing = useMemo(
    () => calculateOrderPricing(subtotal, deliveryMethod),
    [subtotal, deliveryMethod]
  );

  const defaultValues = useMemo<AddressInput>(
    () =>
      savedAddress ?? {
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
    [savedAddress, user]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues,
  });

  useEffect(() => {
    if ((savedAddress || user) && !isDirty) {
      reset(defaultValues);
    }
  }, [savedAddress, user, isDirty, reset, defaultValues]);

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

  const handleUseCurrentLocation = () => {
    // Check for a secure connection
    if (!window.isSecureContext) {
      const message =
        "Location access requires a secure HTTPS connection.";

      setLocationFeedback({ tone: "error", message });
      toast.error(message, { id: "geo-insecure" });
      return;
    }

    // Check browser support
    if (!("geolocation" in navigator)) {
      const message =
        "Location services are unavailable in your browser. Please enter your address manually.";

      setLocationFeedback({ tone: "error", message });
      toast.error(message, { id: "geo-unsupported" });
      return;
    }

    // Cancel previous location lookup
    locationAbortRef.current?.abort();

    const controller = new AbortController();
    locationAbortRef.current = controller;

    setIsLocating(true);
    setLocationFeedback(null);

    // Request location and trigger native browser permission popup
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (controller.signal.aborted) {
          return;
        }

        void (async () => {
          try {
            const { latitude, longitude } = position.coords;

            const result = await locationService.reverseGeocode(
              latitude,
              longitude,
              controller.signal
            );

            if (controller.signal.aborted) {
              return;
            }

            const { address, attribution } = result;

            // Check delivery availability
            if (!address.withinIndia) {
              const message =
                "Delivery is currently available only within India.";

              setLocationFeedback({
                tone: "warning",
                message,
                attribution,
              });

              toast.error(message, { id: "geo-outside-india" });
              return;
            }

            let populatedCount = 0;

            // Populate available address fields
            const applyField = (
              field: keyof AddressInput,
              value?: string
            ) => {
              const trimmed = value?.trim();

              if (!trimmed) {
                return;
              }

              setValue(field, trimmed, {
                shouldDirty: true,
                shouldValidate: true,
              });

              populatedCount += 1;
            };

            applyField("addressLine1", address.addressLine1);
            applyField("addressLine2", address.addressLine2);
            applyField("city", address.city);
            applyField("state", address.state);
            applyField("postalCode", address.postalCode);
            applyField("country", address.country);

            // Handle incomplete address
            if (populatedCount === 0) {
              const message =
                "Location detected, but address details were incomplete. Please enter your address manually.";

              setLocationFeedback({
                tone: "warning",
                message,
                attribution,
              });

              toast.error(message, { id: "geo-incomplete" });
              return;
            }

            // Successful location detection
            setLocationFeedback({
              tone: "success",
              message:
                "Address detected successfully. Please review and update the details if required.",
              attribution,
            });

            toast.success("Address updated successfully.", {
              id: "geo-success",
            });
          } catch (err) {
            if (controller.signal.aborted) {
              return;
            }

            const message = getApiErrorMessage(
              err,
              "Unable to retrieve your address. Please enter it manually."
            );

            setLocationFeedback({ tone: "error", message });

            toast.error(message, {
              id: "geo-service-error",
            });
          } finally {
            if (!controller.signal.aborted) {
              setIsLocating(false);
            }
          }
        })();
      },

      // Handle geolocation errors
      (geoError) => {
        if (controller.signal.aborted) {
          return;
        }

        setIsLocating(false);

        let message: string;

        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            message =
              "Location access denied. Please click the site settings icon beside the browser address bar, allow Location access, and try again.";
            break;

          case geoError.POSITION_UNAVAILABLE:
            message =
              "Unable to detect your location. Please enable your device location services and try again.";
            break;

          case geoError.TIMEOUT:
            message =
              "Location request timed out. Please try again.";
            break;

          default:
            message =
              "Unable to access your location. Please enter your address manually.";
        }

        setLocationFeedback({
          tone: "warning",
          message,
        });

        toast.error(message, {
          id: "geo-error",
        });
      },

      // Geolocation options
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  };

  const onSubmit = (values: AddressInput) => {
    if (items.length === 0) {
      return;
    }

    dispatch(setCheckoutAddress(values));
    navigate("/checkout/delivery");
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Checkout &middot; Step 1 of 3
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

      {items.length > 0 && <CheckoutStepper currentStep={1} />}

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
            Continue Shopping
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          noValidate
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-heading text-xl font-bold text-primary">
                    Delivery Address
                  </h2>
                  <p className="mt-1 text-sm text-secondary">
                    Enter your shipping details before choosing delivery speed.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={isLocating}
                  onClick={handleUseCurrentLocation}
                  className="shrink-0"
                >
                  <FontAwesomeIcon
                    icon={faLocationCrosshairs}
                    aria-hidden="true"
                  />
                  <span>
                    {isLocating ? "Detecting..." : "Use Current Location"}
                  </span>
                </Button>
              </div>

              {locationFeedback && (
                <div
                  role="status"
                  className={[
                    "mt-5 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs sm:text-sm",
                    locationFeedback.tone === "success"
                      ? "border-success/30 bg-success/10 text-success"
                      : locationFeedback.tone === "warning"
                        ? "border-border bg-background text-primary"
                        : "border-error/30 bg-error/10 text-error",
                  ].join(" ")}
                >
                  <FontAwesomeIcon
                    icon={
                      locationFeedback.tone === "success"
                        ? faCircleCheck
                        : faCircleExclamation
                    }
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p>{locationFeedback.message}</p>
                    {locationFeedback.attribution && (
                      <p className="text-[11px] opacity-80">
                        {locationFeedback.attribution}
                      </p>
                    )}
                  </div>
                </div>
              )}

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
                  <span>Continue to Delivery</span>
                  <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                </Button>
              }
            />
          </aside>
        </form>
      )}
    </div>
  );
}
