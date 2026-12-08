// Above-the-fold homepage banner introducing TechAvenue with shop CTA and hero hardware artwork.
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch } from "../../store/hooks";
import { resetProductFilters } from "../../store/slices/productSlice";

export function HeroSection() {
  const dispatch = useAppDispatch();
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-24">
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              Engineered for Excellence
            </p>

            <h1 className="font-heading text-4xl font-bold leading-[1.05] tracking-tight text-primary sm:text-5xl lg:text-6xl">
              Technology
              <br />
              Redefined
            </h1>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
            Discover exceptional technology. Experience the extraordinary across
            curated flagship smartphones, studio laptops, reference audio, and
            precision accessories.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/shop"
              onClick={() => dispatch(resetProductFilters())}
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
          <div className="mx-auto w-full max-w-sm sm:max-w-md lg:max-w-full">
            <div className="hidden lg:block">
              <img
                src="/images/homePage.png"
                alt="TechAvenue electronics showcase"
                width={1593}
                height={1593}
                className="h-auto w-full select-none object-contain transition-transform duration-300 ease-in-out hover:scale-[1.02] motion-reduce:transform-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
