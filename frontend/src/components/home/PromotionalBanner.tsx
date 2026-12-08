// Homepage mid-page promotional callout banner with category deep links to Audio and Monitors.
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch } from "../../store/hooks";
import {
  resetProductFilters,
  setCategoryFilter,
} from "../../store/slices/productSlice";

export function PromotionalBanner() {
  const dispatch = useAppDispatch();

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
      <div className="rounded-xl border border-border bg-noir px-6 py-12 text-porcelain transition-shadow duration-200 hover:shadow-lg dark:bg-surface sm:px-12 lg:py-16">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-4">
            <span className="inline-block rounded-md bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-button-text">
              Studio &amp; Audio Showcase
            </span>
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Precision acoustics and color-calibrated displays
            </h2>
            <p className="text-sm leading-relaxed text-porcelain/75 sm:text-base">
              Pair reference open-back headphones and noise-cancelling gear with
              5K and QD-OLED workstation monitors built for uninterrupted focus.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/shop"
              onClick={() => {
                dispatch(resetProductFilters());
                dispatch(setCategoryFilter("Headphones & Earbuds"));
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-medium text-button-text transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span>Shop Audio</span>
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </Link>
            <Link
              to="/shop"
              onClick={() => {
                dispatch(resetProductFilters());
                dispatch(setCategoryFilter("Monitors"));
              }}
              className="inline-flex items-center rounded-lg border border-porcelain/25 px-5 py-3 text-sm font-medium text-porcelain transition-colors duration-200 hover:border-porcelain focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Shop Monitors
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
