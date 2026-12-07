// Centered live-region spinner shown while asynchronous route or catalog data is loading.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

export interface LoaderProps {
  message?: string;
  fullHeight?: boolean;
}

export function Loader({
  message = "Loading...",
  fullHeight = false,
}: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "flex flex-col items-center justify-center gap-3 py-12 text-secondary",
        fullHeight ? "min-h-[50vh]" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <FontAwesomeIcon
        icon={faSpinner}
        spin
        className="text-2xl text-brand"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
