// Stepper control for adjusting item quantities in product cards, details, and shopping cart rows.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";

export interface QuantityControlProps {
  value: number;
  min?: number;
  max?: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "sm" | "md";
}

export function QuantityControl({
  value,
  min = 1,
  max,
  onIncrement,
  onDecrement,
  disabled = false,
  fullWidth = false,
  size = "md",
}: QuantityControlProps) {
  // Compute button availability against optional min/max item limits
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && (max === undefined || value < max);
  const buttonSizeClass = size === "sm" ? "h-8 w-9" : "h-10 w-10";

  return (
    <div
      className={[
        "animate-swap-in inline-flex items-center rounded-lg border border-transparent bg-brand text-button-text transition-colors duration-200",
        fullWidth ? "w-full justify-between" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        className={`flex ${buttonSizeClass} items-center justify-center rounded-l-lg transition-all duration-150 ease-out hover:bg-brand-hover active:scale-95 motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <FontAwesomeIcon icon={faMinus} className="text-xs" aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className="min-w-[2.5rem] px-2 text-center text-sm font-semibold tabular-nums "
      >
        {value}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        className={`flex ${buttonSizeClass} items-center justify-center rounded-r-lg transition-all duration-150 ease-out hover:bg-brand-hover active:scale-95 motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden="true" />
      </button>
    </div>
  );
}
