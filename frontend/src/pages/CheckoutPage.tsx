// Checkout Step 1: captures and validates shipping address details with authenticated user contact autofill.
import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faBagShopping,
} from "@fortawesome/free-solid-svg-icons";
import {
  addressSchema,
  calculateOrderPricing,
  type AddressInput,
} from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectAuthUser } from "../store/slices/authSlice";
import {
  selectCartItemCount,
  selectCartItems,
  selectCartSubtotal,
} from "../store/slices/cartSlice";
import {
  selectCheckoutAddress,
  selectCheckoutDeliveryMethod,
  setCheckoutAddress,
} from "../store/slices/checkoutSlice";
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
  const itemCount = useAppSelector(selectCartItemCount);
  const subtotal = useAppSelector(selectCartSubtotal);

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
    formState: { errors, isDirty, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues,
  });

  // Sync profile/saved defaults only before the user modifies any field
  useEffect(() => {
    if ((savedAddress || user) && !isDirty) {
      reset(defaultValues);
    }
  }, [savedAddress, user, isDirty, reset, defaultValues]);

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
              <div>
                <h2 className="font-heading text-xl font-bold text-primary">
                  Delivery Address
                </h2>
                <p className="mt-1 text-sm text-secondary">
                  Enter your shipping details before choosing delivery speed.
                </p>
              </div>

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
              items={items}
              itemCount={itemCount}
              pricing={pricing}
              deliveryMethod={deliveryMethod}
              actions={
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={isSubmitting || items.length === 0}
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
