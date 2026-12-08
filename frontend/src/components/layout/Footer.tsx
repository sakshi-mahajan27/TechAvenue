// Site-wide dark footer with quick links, category shortcuts, and customer support contact details.
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faLocationDot,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";
import { PRODUCT_CATEGORIES } from "@techavenue/shared";
import { useAppDispatch } from "../../store/hooks";
import {
  resetProductFilters,
  setCategoryFilter,
} from "../../store/slices/productSlice";

export function Footer() {
  const dispatch = useAppDispatch();
  const featuredCategories = PRODUCT_CATEGORIES.slice(0, 5);

  const quickLinks = [
    { name: "Home", path: "/" },
    { name: "Shop All Products", path: "/shop" },
    { name: "Shopping Cart", path: "/cart" },
    { name: "Sign In", path: "/login" },
  ];

  const linkClass =
    "text-porcelain/80 transition-colors duration-200 hover:text-porcelain";

  const headingClass =
    "text-xs font-semibold uppercase tracking-[0.18em] text-porcelain/60";

  return (
    <footer
      style={{ viewTransitionName: "site-footer" }}
      className="border-t border-border bg-noir text-porcelain"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded font-heading text-2xl font-bold tracking-tight text-porcelain focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <img
                src="/images/logo.png"
                alt=""
                width={1638}
                height={907}
                aria-hidden="true"
                className="h-7 w-auto shrink-0 object-contain"
              />
              <span>TechAvenue</span>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-porcelain/70">
              Your destination for electronics, gadgets, and computer
              accessories. Discover products from leading technology
              brands, all in one place.
            </p>
          </div>

          <div>
            <h3 className={headingClass}>Quick Links</h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className={linkClass} onClick={() => {
                    if (link.path === "/shop") {
                      dispatch(resetProductFilters());
                    }
                    if (link.path === "/") {
                      window.scrollTo({
                        top: 0,
                        behavior: window.matchMedia(
                          "(prefers-reduced-motion: reduce)"
                        ).matches
                          ? "instant"
                          : "smooth",
                      });
                    }
                  }}>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={headingClass}>Top Categories</h3>

            <ul className="mt-4 space-y-2.5 text-sm">
              {featuredCategories.map((category) => (
                <li key={category}>
                  <Link
                    to="/shop"
                    onClick={() => {
                      dispatch(resetProductFilters());
                      dispatch(setCategoryFilter(category));
                    }}
                    className={linkClass}
                  >
                    {category}
                  </Link>
                </li>
              ))}

              <li>
                <Link
                  to="/shop"
                  onClick={() => dispatch(resetProductFilters())}
                  className={linkClass}
                >
                  View All Categories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={headingClass}>Stay Connected</h3>

            <ul className="mt-4 space-y-2.5 text-sm text-porcelain/75">
              <li>
                <a
                  href="tel:+919875689754"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-porcelain focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                >
                  <FontAwesomeIcon
                    icon={faPhone}
                    className="w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  <span>+91 9875689754</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@techavenue.com"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-porcelain focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
                >
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  <span>support@techavenue.com</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <FontAwesomeIcon
                  icon={faLocationDot}
                  className="mt-0.5 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>123 Tech Park, Silicon Valley, Bangalore 560066</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-10 border-t border-porcelain/15 pt-6 text-center text-sm text-porcelain/60">
          <p>
            &copy; {new Date().getFullYear()} TechAvenue. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}