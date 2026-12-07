// Accessible radio selector for Standard vs Express shipping with dynamic fee calculation.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBolt, faTruck } from "@fortawesome/free-solid-svg-icons";
import {
  calculateDeliveryCharge,
  DELIVERY_OPTION_META,
  FREE_STANDARD_DELIVERY_THRESHOLD,
  type DeliveryMethod,
} from "@techavenue/shared";
import { formatCurrency } from "../../utils/formatCurrency";

export interface DeliveryOptionsProps {
  subtotal: number;
  selectedMethod: DeliveryMethod;
  onChange: (method: DeliveryMethod) => void;
  error?: string;
}

// Static option metadata combined with runtime subtotal-based fee calculation
const METHODS: Array<{
  method: DeliveryMethod;
  icon: typeof faTruck;
  subtitle: string;
}> = [
  {
    method: "standard",
    icon: faTruck,
    subtitle: `Estimated delivery in ${DELIVERY_OPTION_META.standard.estimatedWindow}. Free on orders of ${formatCurrency(FREE_STANDARD_DELIVERY_THRESHOLD)} or more.`,
  },
  {
    method: "express",
    icon: faBolt,
    subtitle: `Priority dispatch with estimated delivery in ${DELIVERY_OPTION_META.express.estimatedWindow}.`,
  },
];

export function DeliveryOptions({
  subtotal,
  selectedMethod,
  onChange,
  error,
}: DeliveryOptionsProps) {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <h2 className="font-heading text-xl font-bold text-primary">
        Select Delivery Method
      </h2>
      <p className="mt-1 text-sm text-secondary">
        Choose your preferred shipping speed for this order.
      </p>

      <div
        role="radiogroup"
        aria-label="Delivery options"
        className="mt-6 space-y-3"
      >
        {METHODS.map(({ method, icon, subtitle }) => {
          const isSelected = selectedMethod === method;
          const charge = calculateDeliveryCharge(subtotal, method);

          return (
            <button
              key={method}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(method)}
              className={[
                "flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                isSelected
                  ? "border-brand bg-brand/5"
                  : "border-border bg-background hover:border-primary",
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
                  <FontAwesomeIcon icon={icon} aria-hidden="true" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-sm font-semibold text-primary sm:text-base">
                      {DELIVERY_OPTION_META[method].label}
                    </span>
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-medium text-secondary">
                      {DELIVERY_OPTION_META[method].estimatedWindow}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-secondary sm:text-sm">
                    {subtitle}
                  </p>
                </div>
              </div>

              <span className="shrink-0 font-heading text-sm font-bold text-primary sm:text-base">
                {charge === 0 ? "Free" : formatCurrency(charge)}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-error">
          {error}
        </p>
      )}
    </section>
  );
}
