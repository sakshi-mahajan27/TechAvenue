// Visual 3-step checkout progress indicator allowing navigation back to completed steps.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";

export type CheckoutStepNumber = 1 | 2 | 3;

export interface CheckoutStepperProps {
  currentStep: CheckoutStepNumber;
  onStepSelect?: (step: CheckoutStepNumber) => void;
}

const STEPS: Array<{ step: CheckoutStepNumber; label: string }> = [
  { step: 1, label: "Delivery Address" },
  { step: 2, label: "Delivery Options" },
  { step: 3, label: "Payment" },
];

export function CheckoutStepper({
  currentStep,
  onStepSelect,
}: CheckoutStepperProps) {
  return (
    <nav aria-label="Checkout progress" className="mt-6">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {STEPS.map(({ step, label }) => {
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;
          const canJumpBack = Boolean(onStepSelect && isCompleted);

          return (
            <li key={step}>
              <button
                type="button"
                disabled={!canJumpBack}
                onClick={() => {
                  if (canJumpBack && onStepSelect) {
                    onStepSelect(step);
                  }
                }}
                aria-current={isActive ? "step" : undefined}
                className={[
                  "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors sm:px-4 sm:py-3",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  isActive
                    ? "border-brand bg-brand/5 text-primary"
                    : isCompleted
                      ? "border-border bg-surface text-primary hover:border-primary"
                      : "cursor-default border-border bg-surface/60 text-secondary",
                ].join(" ")}
              >
                <span
                  className={[
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    isActive || isCompleted
                      ? "bg-brand text-button-text"
                      : "border border-border bg-background text-secondary",
                  ].join(" ")}
                >
                  {isCompleted ? (
                    <FontAwesomeIcon icon={faCheck} aria-hidden="true" />
                  ) : (
                    step
                  )}
                </span>

                <span className="min-w-0 truncate text-xs font-semibold sm:text-sm">
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
