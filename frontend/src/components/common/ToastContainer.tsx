import { useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  dismissToast,
  selectToasts,
  type ToastItem,
} from "../../store/slices/toastSlice";

const TOAST_DURATION_MS = 2800;

function ToastBanner({ toast }: { toast: ToastItem }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      dispatch(dismissToast(toast.id));
    }, TOAST_DURATION_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [dispatch, toast.id]);

  const isSuccess = toast.variant === "success";

  return (
    <div
      role="status"
      className="pointer-events-auto flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-primary shadow-lg"
    >
      <FontAwesomeIcon
        icon={isSuccess ? faCircleCheck : faCircleExclamation}
        className={`text-base ${isSuccess ? "text-success" : "text-error"}`}
        aria-hidden="true"
      />
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-md text-secondary transition-colors hover:bg-muted/60 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <FontAwesomeIcon icon={faXmark} className="text-xs" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useAppSelector(selectToasts);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastBanner key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
