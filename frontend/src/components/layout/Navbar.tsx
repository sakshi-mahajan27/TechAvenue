// Sticky storefront header with navigation links, theme switcher, cart count badge, and mobile drawer trigger.
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBagShopping,
  faBars,
  faMoon,
  faSun,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { selectAuthUser } from "../../store/slices/authSlice";
import { selectCartItemCount } from "../../store/slices/cartSlice";
import { selectThemeMode, toggleTheme } from "../../store/slices/themeSlice";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const cartItemCount = useAppSelector(selectCartItemCount);
  const themeMode = useAppSelector(selectThemeMode);
  const isDark = themeMode === "dark";

  // Highlight active route link with accent styling
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    [
      "text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded px-1.5 py-1",
      isActive ? "text-accent" : "text-secondary hover:text-primary",
    ].join(" ");

  return (
    <header
      style={{ viewTransitionName: "site-navbar" }}
      className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm transition-colors duration-200"
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-6 lg:gap-10">
          <Link
            to="/"
            className="inline-flex min-w-0 items-center gap-2 rounded font-heading text-xl font-bold tracking-tight text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:gap-2.5 sm:text-2xl"
          >
            <img
              src="/images/logo.png"
              alt=""
              width={1638}
              height={907}
              aria-hidden="true"
              className="h-6 w-auto shrink-0 object-contain sm:h-7"
            />
            <span className="truncate">TechAvenue</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              Shop
            </NavLink>
          </nav>
        </div>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="group inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-all duration-200 ease-out hover:border-primary hover:bg-muted/60 active:scale-95 motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <FontAwesomeIcon
              icon={isDark ? faSun : faMoon}
              className="text-base transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </button>

          <Link
            to="/cart"
            className="group inline-flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-primary transition-colors duration-200 hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="relative inline-flex items-center justify-center">
              <FontAwesomeIcon
                icon={faBagShopping}
                className="text-lg transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transform-none"
                aria-hidden="true"
              />
              {cartItemCount > 0 && (
                <span
                  key={cartItemCount}
                  aria-label={`${cartItemCount} items in cart`}
                  className="animate-badge-pop absolute -right-2 -top-2 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-button-text"
                >
                  {cartItemCount}
                </span>
              )}
            </span>
            <span>Cart</span>
          </Link>

          {user ? (
            <>
              <Link
                to="/profile"
                className="group inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-primary transition-colors duration-200 hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <FontAwesomeIcon
                  icon={faUser}
                  className="text-base text-accent transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transform-none"
                  aria-hidden="true"
                />
                <span>{user.firstName}</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="group inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-primary transition-colors duration-200 hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <FontAwesomeIcon
                  icon={faUser}
                  className="text-base transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transform-none"
                  aria-hidden="true"
                />
                <span>Sign In</span>
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center rounded-lg bg-brand px-4 py-1.5 text-sm font-medium text-button-text transition-all duration-200 ease-out hover:bg-brand-hover active:scale-[0.98] motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:hidden">
          <Link
            to="/cart"
            aria-label={
              cartItemCount > 0
                ? `Shopping cart (${cartItemCount} items)`
                : "Shopping cart"
            }
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors duration-200 hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:h-10 sm:w-10"
          >
            <FontAwesomeIcon
              icon={faBagShopping}
              className="text-base sm:text-lg"
              aria-hidden="true"
            />
            {cartItemCount > 0 && (
              <span
                key={cartItemCount}
                className="animate-badge-pop absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-button-text"
              >
                {cartItemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors duration-200 hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:h-10 sm:w-10"
          >
            <FontAwesomeIcon
              icon={isDark ? faSun : faMoon}
              className="text-base sm:text-lg"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors duration-200 hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:h-10 sm:w-10"
          >
            <FontAwesomeIcon
              icon={faBars}
              className="text-lg sm:text-xl"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
}
