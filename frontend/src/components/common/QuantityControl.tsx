import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";

export interface QuantityControlProps {
  value: number;
  min?: number;
  max?: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
}

export function QuantityControl({
  value,
  min = 1,
  max,
  onIncrement,
  onDecrement,
  disabled = false,
}: QuantityControlProps) {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && (max === undefined || value < max);

  return (
    <div
      className="inline-flex items-center rounded-lg border border-border bg-surface"
      role="group"
      aria-label="Quantity selector"
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        className="flex h-10 w-10 items-center justify-center rounded-l-lg text-primary transition-colors hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FontAwesomeIcon icon={faMinus} className="text-xs" aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className="min-w-[2.5rem] px-2 text-center text-sm font-semibold tabular-nums text-primary"
      >
        {value}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        className="flex h-10 w-10 items-center justify-center rounded-r-lg text-primary transition-colors hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-40"
      >
        <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden="true" />
      </button>
    </div>
  );
}
