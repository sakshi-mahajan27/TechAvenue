import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBagShopping,
  faBars,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useAppSelector } from "../../store/hooks";
import { selectAuthUser } from "../../store/slices/authSlice";
import { selectCartItemCount } from "../../store/slices/cartSlice";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const user = useAppSelector(selectAuthUser);
  const cartItemCount = useAppSelector(selectCartItemCount);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    [
      "text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded px-1.5 py-1",
      isActive ? "text-accent" : "text-secondary hover:text-primary",
    ].join(" ");

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-10">
          <Link
            to="/"
            className="font-heading text-2xl font-bold tracking-tight text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded"
          >
            TechAvenue<span className="text-brand">.</span>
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

        <div className="hidden items-center gap-4 md:flex">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="relative inline-flex items-center justify-center">
              <FontAwesomeIcon
                icon={faBagShopping}
                className="text-lg"
                aria-hidden="true"
              />
              {cartItemCount > 0 && (
                <span
                  aria-label={`${cartItemCount} items in cart`}
                  className="absolute -right-2 -top-2 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-button-text"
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
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <FontAwesomeIcon
                  icon={faUser}
                  className="text-base text-accent"
                  aria-hidden="true"
                />
                <span>{user.firstName}</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <FontAwesomeIcon
                  icon={faUser}
                  className="text-base"
                  aria-hidden="true"
                />
                <span>Sign In</span>
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center rounded-lg bg-brand px-4 py-1.5 text-sm font-medium text-button-text transition-colors hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand md:hidden"
        >
          <FontAwesomeIcon icon={faBars} className="text-xl" aria-hidden="true" />
        </button>
      </div>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </header>
  );
}
