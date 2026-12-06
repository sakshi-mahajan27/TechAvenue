import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import type { Product } from "@techavenue/shared";
import { formatCurrency } from "../../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../../utils/productImage";

export interface HeroSectionProps {
  spotlightProduct?: Product;
}

export function HeroSection({ spotlightProduct }: HeroSectionProps) {
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-24">
        <div className="space-y-6 lg:col-span-7">
          <div className="animate-home-reveal space-y-6" style={{ animationDelay: "80ms" }}>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              Engineered for Excellence
            </p>

            <h1 className="font-heading text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl lg:text-6xl">
              Technology<span className="text-brand">.</span>
              <br />
              Redefined<span className="text-brand">.</span>
            </h1>
          </div>

          <p
            className="animate-home-reveal max-w-xl text-base leading-relaxed text-secondary sm:text-lg"
            style={{ animationDelay: "300ms" }}
          >
            Discover exceptional technology. Experience the extraordinary across
            curated flagship smartphones, studio laptops, reference audio, and
            precision accessories.
          </p>

          <div
            className="animate-home-reveal flex flex-wrap items-center gap-4 pt-2"
            style={{ animationDelay: "520ms" }}
          >
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 rounded-lg bg-brand px-6 py-3 text-sm font-medium text-button-text transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <span>Explore Collection</span>
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </Link>

            <a
              href="#featured-products"
              className="inline-flex items-center rounded-lg border border-border bg-surface px-6 py-3 text-sm font-medium text-primary transition-colors duration-200 hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              View Featured
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div
            className="animate-home-reveal rounded-xl border border-border bg-background p-6 sm:p-8"
            style={{ animationDelay: "720ms" }}
          >
            {spotlightProduct ? (
              <Link
                to={`/products/${spotlightProduct.id}`}
                className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-lg"
              >
                <div className="aspect-square w-full overflow-hidden rounded-lg border border-border bg-surface p-4">
                  <div
                    className="animate-hero-image-reveal h-full w-full"
                    style={{ animationDelay: "720ms" }}
                  >
                    <img
                      src={getPrimaryProductImage(spotlightProduct.images)}
                      alt={spotlightProduct.name}
                      onError={handleProductImageError}
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
                    />
                  </div>
                </div>
                <div className="mt-5 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                      Spotlight · {spotlightProduct.brand}
                    </p>
                    <h2 className="mt-1 truncate font-heading text-lg font-semibold text-primary">
                      {spotlightProduct.name}
                    </h2>
                  </div>
                  <p className="shrink-0 font-heading text-lg font-bold text-primary">
                    {formatCurrency(spotlightProduct.price)}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-square flex-col items-center justify-center rounded-lg border border-border bg-surface p-8 text-center">
                <p className="font-heading text-2xl font-bold text-primary">
                  Noir &amp; Ruby<span className="text-brand">.</span>
                </p>
                <p className="mt-2 text-sm text-secondary">
                  Precision electronics curated for modern workflows.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
