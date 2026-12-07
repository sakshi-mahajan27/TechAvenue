// Profile order history list showing placed orders, item thumbnails, totals, and detail links.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import type { Order } from "@techavenue/shared";
import { ProductLink } from "../product/ProductLink";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import { handleProductImageError } from "../../utils/productImage";
import { Loader } from "../common/Loader";
import { ErrorState } from "../common/ErrorState";

export interface OrderHistoryProps {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

// Normalizes stored payment code to user-facing display label
function formatPaymentMethod(method?: string): string {
  if (!method || method === "cod") {
    return "Cash on Delivery";
  }
  return method.toUpperCase();
}

export function OrderHistory({
  orders,
  isLoading,
  error,
  onRetry,
}: OrderHistoryProps) {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-xl font-bold text-primary">
            My Orders
          </h2>
          <p className="mt-1 text-sm text-secondary">
            View your order details.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="mt-6">
          <Loader message="Loading your orders..." />
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6">
          <ErrorState
            title="Could not load order history"
            message={error}
            onRetry={onRetry}
          />
        </div>
      )}

      {!isLoading && !error && orders.length === 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-background p-4 text-sm text-secondary">
          <FontAwesomeIcon
            icon={faBoxOpen}
            className="text-lg"
            aria-hidden="true"
          />
          <span>No orders placed yet.</span>
        </div>
      )}

      {!isLoading && !error && orders.length > 0 && (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-border bg-background p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:flex sm:flex-wrap sm:items-center sm:gap-8">
                  <div>
                    <p className="text-xs text-secondary">Order ID</p>
                    <p className="font-heading font-semibold text-primary">
                      {order.orderNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-secondary">Date Placed</p>
                    <p className="font-medium text-primary">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-secondary">Payment Method</p>
                    <p className="font-medium text-primary">
                      {formatPaymentMethod(order.paymentMethod)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-secondary">Total Amount</p>
                    <p className="font-heading font-bold text-primary">
                      {formatCurrency(order.total)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold capitalize text-success">
                    {order.status}
                  </span>
                </div>
              </div>

              <ul className="mt-4 divide-y divide-border">
                {order.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={handleProductImageError}
                        className="h-12 w-12 shrink-0 rounded-lg border border-border bg-surface object-contain p-1"
                      />
                      <div className="min-w-0">
                        <ProductLink
                          productId={item.productId}
                          className="block truncate text-sm font-medium text-primary hover:text-brand"
                        >
                          {item.name}
                        </ProductLink>
                        <p className="text-xs text-secondary">
                          Qty: {item.quantity} &times;{" "}
                          {formatCurrency(item.unitPrice)}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-semibold text-primary">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
