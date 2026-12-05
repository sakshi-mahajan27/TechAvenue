import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCamera,
  faClock,
  faDesktop,
  faGamepad,
  faHeadphones,
  faKeyboard,
  faLaptop,
  faMobileScreen,
  faTabletScreenButton,
  faVolumeHigh,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import type { ProductCategory } from "@techavenue/shared";
import { Loader } from "../common/Loader";
import { ErrorState } from "../common/ErrorState";

const CATEGORY_ICONS: Record<ProductCategory, IconDefinition> = {
  Smartphones: faMobileScreen,
  Laptops: faLaptop,
  Tablets: faTabletScreenButton,
  "Headphones & Earbuds": faHeadphones,
  Smartwatches: faClock,
  Cameras: faCamera,
  Monitors: faDesktop,
  "Gaming Accessories": faGamepad,
  Speakers: faVolumeHigh,
  "Computer Accessories": faKeyboard,
};

export interface CategorySectionProps {
  categories: ProductCategory[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function CategorySection({
  categories,
  isLoading,
  error,
  onRetry,
}: CategorySectionProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Categories
          </p>
          <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            Discover the essentials.
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
        >
          <span>Browse all categories</span>
          <FontAwesomeIcon icon={faArrowRight} className="text-xs" aria-hidden="true" />
        </Link>
      </div>

      {isLoading && <Loader message="Loading categories..." />}

      {!isLoading && error && (
        <div className="mt-8">
          <ErrorState
            title="Could not load categories"
            message={error}
            onRetry={onRetry}
          />
        </div>
      )}

      {!isLoading && !error && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <Link
              key={category}
              to={`/shop?category=${encodeURIComponent(category)}`}
              className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted/60 text-primary transition-colors group-hover:bg-brand group-hover:text-button-text">
                <FontAwesomeIcon
                  icon={CATEGORY_ICONS[category]}
                  className="text-base"
                  aria-hidden="true"
                />
              </span>

              <div className="mt-6">
                <h3 className="font-heading text-base font-semibold text-primary">
                  {category}
                </h3>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                  <span>Explore collection</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="text-[10px]"
                    aria-hidden="true"
                  />
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
