// Order confirmation view: renders itemized order summary either from checkout navigation state or GET /api/orders/:id.
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleCheck,
  faLocationDot,
  faReceipt,
} from "@fortawesome/free-solid-svg-icons";
import { DELIVERY_OPTION_META, type Order } from "@techavenue/shared";
import * as orderService from "../services/orderService";
import { getApiErrorMessage } from "../utils/errorHandler";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { handleProductImageError } from "../utils/productImage";
import { Loader } from "../components/common/Loader";
import { ErrorState } from "../components/common/ErrorState";
import { ProductLink } from "../components/product/ProductLink";

interface OrderLocationState {
  order?: Order;
}

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  // Reuse order passed via navigation state right after checkout; fetch from API on direct load/refresh
  const stateOrder = (location.state as OrderLocationState | null)?.order;
  const initialOrder =
    stateOrder && id && stateOrder.id === id ? stateOrder : null;

  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [isLoading, setIsLoading] = useState(!initialOrder);
  const [error, setError] = useState<string | null>(null);

  // Fetches order record from backend when loaded via bookmark, refresh, or profile history
  const loadOrder = useCallback(
    async (signal?: AbortSignal) => {
      if (!id) {
        setError("Order ID is missing.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const fetchedOrder = await orderService.fetchOrderById(id, signal);
        setOrder(fetchedOrder);
      } catch (err) {
        if (signal?.aborted) {
          return;
        }
        const message = getApiErrorMessage(
          err,
          "Unable to load order confirmation details."
        );
        setError(message);
        toast.error(message, { id: "order-detail-error" });
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [id]
  );

  // Skip extra API request when full order object was passed through React Router state
  useEffect(() => {
    if (initialOrder) {
      setOrder(initialOrder);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    void loadOrder(controller.signal);

    return () => {
      controller.abort();
    };
  }, [initialOrder, loadOrder]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <Loader message="Loading your order details..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <ErrorState
          title="Could not load order"
          message={error ?? "The requested order could not be found."}
          onRetry={() => {
            void loadOrder();
          }}
        />
        <div className="mt-6 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            <span>Continue Shopping</span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="text-xs"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
              <FontAwesomeIcon
                icon={faCircleCheck}
                className="text-2xl"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Order Confirmed
              </p>
              <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                Thank you, {order.address.fullName}
              </h1>
              <p className="mt-1 text-sm text-secondary">
                Your order has been placed and is being prepared for shipment.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background px-4 py-3 text-left sm:text-right">
            <p className="text-xs uppercase tracking-wider text-secondary">
              Order Number
            </p>
            <p className="mt-0.5 font-heading text-base font-bold text-primary">
              {order.orderNumber}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <dt className="text-xs text-secondary">Order Date</dt>
            <dd className="mt-1 text-sm font-semibold text-primary">
              {formatDate(order.createdAt)}
            </dd>
          </div>

          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <dt className="text-xs text-secondary">Estimated Delivery</dt>
            <dd className="mt-1 text-sm font-semibold text-primary">
              {formatDate(order.estimatedDeliveryDate)}
            </dd>
          </div>

          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <dt className="text-xs text-secondary">Delivery Method</dt>
            <dd className="mt-1 text-sm font-semibold text-primary">
              {DELIVERY_OPTION_META[order.deliveryMethod].label} (
              {DELIVERY_OPTION_META[order.deliveryMethod].estimatedWindow})
            </dd>
          </div>

          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <dt className="text-xs text-secondary">Payment Method</dt>
            <dd className="mt-1 text-sm font-semibold text-primary">
              {(order.paymentMethod ?? "cod") === "cod"
                ? "Cash on Delivery"
                : order.paymentMethod}
            </dd>
          </div>
        </dl>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="rounded-xl border border-border bg-surface p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
            <FontAwesomeIcon
              icon={faReceipt}
              className="text-sm text-accent"
              aria-hidden="true"
            />
            <span>Ordered Items</span>
          </h2>

          <ul className="mt-5 divide-y divide-border">
            {order.items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <ProductLink
                    productId={item.productId}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-background p-1.5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      onError={handleProductImageError}
                      className="h-full w-full object-contain"
                    />
                  </ProductLink>
                  <div className="min-w-0">
                    <ProductLink
                      productId={item.productId}
                      className="block truncate font-heading text-sm font-semibold text-primary hover:text-brand sm:text-base"
                    >
                      {item.name}
                    </ProductLink>
                    <p className="mt-0.5 text-xs text-secondary sm:text-sm">
                      {formatCurrency(item.unitPrice)} &times; {item.quantity}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 font-heading text-sm font-bold text-primary sm:text-base">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
              <FontAwesomeIcon
                icon={faLocationDot}
                className="text-sm text-accent"
                aria-hidden="true"
              />
              <span>Delivery Address</span>
            </h2>

            <address className="mt-4 space-y-1 text-sm not-italic text-secondary">
              <p className="font-semibold text-primary">
                {order.address.fullName}
              </p>
              <p>{order.address.addressLine1}</p>
              {order.address.addressLine2 && <p>{order.address.addressLine2}</p>}
              {order.address.landmark && (
                <p>Landmark: {order.address.landmark}</p>
              )}
              <p>
                {order.address.city}, {order.address.state}{" "}
                {order.address.postalCode}
              </p>
              <p>{order.address.country}</p>
              <p className="pt-2">Phone: {order.address.phone}</p>
              <p>Email: {order.address.email}</p>
            </address>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6">
            <h2 className="font-heading text-lg font-bold text-primary">
              Payment Summary
            </h2>

            <dl className="mt-4 space-y-3 border-b border-border pb-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Subtotal</dt>
                <dd className="font-medium text-primary">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Tax (10%)</dt>
                <dd className="font-medium text-primary">
                  {formatCurrency(order.tax)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-secondary">Delivery</dt>
                <dd className="font-medium text-primary">
                  {order.deliveryCharge === 0
                    ? "Free"
                    : formatCurrency(order.deliveryCharge)}
                </dd>
              </div>

              {order.discount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-secondary">Discount</dt>
                  <dd className="font-medium text-success">
                    -{formatCurrency(order.discount)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-4 flex items-baseline justify-between gap-4">
              <span className="font-heading text-base font-semibold text-primary">
                Order Total
              </span>
              <span className="font-heading text-xl font-bold text-primary">
                {formatCurrency(order.total)}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/shop"
                className="inline-flex flex-1 items-center justify-center rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-button-text transition-colors hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Continue Shopping
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
