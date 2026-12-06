import { useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBagShopping,
  faChevronRight,
  faHouse,
  faRightFromBracket,
  faStore,
  faUser,
  faUserPlus,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { PRODUCT_CATEGORIES } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logoutUser, selectAuthUser } from "../../store/slices/authSlice";
import { selectCartItemCount } from "../../store/slices/cartSlice";

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const cartItemCount = useAppSelector(selectCartItemCount);
  const user = useAppSelector(selectAuthUser);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleLogout = async () => {
    await dispatch(logoutUser());
    onClose();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    [
      "flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
      isActive
        ? "bg-brand/10 text-accent"
        : "text-primary hover:bg-muted/60",
    ].join(" ");

  return (
    <div
      className="fixed inset-0 z-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-noir/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <nav className="animate-slide-in-right relative ml-auto flex h-full w-80 max-w-[85vw] flex-col border-l border-border bg-surface p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <Link
            to="/"
            onClick={onClose}
            className="font-heading text-xl font-bold tracking-tight text-primary"
          >
            TechAvenue<span className="text-brand">.</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-primary transition-colors hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <NavLink to="/" end className={navLinkClass} onClick={onClose}>
              <span className="inline-flex items-center gap-3">
                <FontAwesomeIcon icon={faHouse} className="w-4 text-secondary" />
                Home
              </span>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="text-xs text-secondary"
              />
            </NavLink>

            <NavLink to="/shop" className={navLinkClass} onClick={onClose}>
              <span className="inline-flex items-center gap-3">
                <FontAwesomeIcon icon={faStore} className="w-4 text-secondary" />
                Shop
              </span>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="text-xs text-secondary"
              />
            </NavLink>

            <NavLink to="/cart" className={navLinkClass} onClick={onClose}>
              <span className="inline-flex items-center gap-3">
                <FontAwesomeIcon
                  icon={faBagShopping}
                  className="w-4 text-secondary"
                />
                Cart
                {cartItemCount > 0 && (
                  <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-xs font-semibold leading-none text-button-text">
                    {cartItemCount}
                  </span>
                )}
              </span>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="text-xs text-secondary"
              />
            </NavLink>
          </div>

          <div className="border-t border-border pt-4">
            <p className="px-3.5 text-xs font-semibold uppercase tracking-wider text-secondary">
              Categories
            </p>
            <ul className="mt-2 space-y-1">
              {PRODUCT_CATEGORIES.slice(0, 6).map((category) => (
                <li key={category}>
                  <Link
                    to={`/shop?category=${encodeURIComponent(category)}`}
                    onClick={onClose}
                    className="block rounded-lg px-3.5 py-2 text-sm text-secondary transition-colors hover:bg-muted/60 hover:text-primary"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-muted/60"
                >
                  <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                  <span>{user.firstName}&apos;s Profile</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-sm font-medium text-porcelain transition-colors hover:bg-noir"
                >
                  <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-muted/60"
                >
                  <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-button-text transition-colors hover:bg-brand-hover"
                >
                  <FontAwesomeIcon icon={faUserPlus} aria-hidden="true" />
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
