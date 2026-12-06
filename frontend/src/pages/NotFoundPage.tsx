import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faStore } from "@fortawesome/free-solid-svg-icons";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <section className="w-full max-w-lg rounded-xl border border-border bg-surface px-6 py-12 text-center sm:px-10">
        <svg
          viewBox="0 0 160 110"
          fill="none"
          aria-hidden="true"
          className="mx-auto h-28 w-40 text-secondary"
        >
          <rect
            x="16"
            y="14"
            width="128"
            height="82"
            rx="12"
            className="fill-background stroke-border"
            strokeWidth="2"
          />
          <circle cx="34" cy="28" r="3" className="fill-brand" />
          <circle cx="46" cy="28" r="3" className="fill-border" />
          <circle cx="58" cy="28" r="3" className="fill-border" />
          <path
            d="M48 68V52l12 10V52m20 0a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm24 16V52l12 10V52"
            className="stroke-primary"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Error 404
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          The page you are looking for does not exist or may have been moved.
          Return home or explore our hardware catalogue.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-button-text transition-colors duration-200 hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <FontAwesomeIcon icon={faHouse} aria-hidden="true" />
            <span>Return Home</span>
          </Link>

          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-primary transition-colors duration-200 hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <FontAwesomeIcon icon={faStore} aria-hidden="true" />
            <span>Browse Shop</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
