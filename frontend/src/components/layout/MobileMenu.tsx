// Portal-based slide-over navigation drawer for mobile viewports with Escape-key and route-change auto-close.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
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
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logoutUser, selectAuthUser } from "../../store/slices/authSlice";
import { selectCartItemCount } from "../../store/slices/cartSlice";

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const MENU_TRANSITION_MS = 250;

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const cartItemCount = useAppSelector(selectCartItemCount);
  const user = useAppSelector(selectAuthUser);

  const [isRendered, setIsRendered] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(isOpen);
  const previousRouteRef = useRef(`${location.pathname}${location.search}`);

  // Automatically close the mobile drawer when React Router navigates to a new route or query string
  useEffect(() => {
    const currentRoute = `${location.pathname}${location.search}`;
    if (previousRouteRef.current !== currentRoute) {
      previousRouteRef.current = currentRoute;
      if (isOpen) {
        onClose();
      }
    }
  }, [location.pathname, location.search, isOpen, onClose]);

  // Manage portal mount/unmount lifecycle so close animation finishes before removing DOM nodes
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      // Wait two frames after mount so CSS slide/fade transitions animate smoothly from off-screen
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });

      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) {
          window.cancelAnimationFrame(raf2);
        }
      };
    }

    setIsVisible(false);
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timerId = window.setTimeout(
      () => {
        setIsRendered(false);
      },
      prefersReducedMotion ? 10 : MENU_TRANSITION_MS
    );

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isOpen]);

  // Lock body scroll and listen for Escape while the drawer is mounted
  useEffect(() => {
    if (!isRendered) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isRendered, onClose]);

  if (!isRendered || typeof document === "undefined") {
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

  // Portal to body so header backdrop-filter/view-transition styles do not clip fixed positioning
  return createPortal(
    <div
      id="mobile-navigation-drawer"
      className="fixed inset-0 z-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div
        className={[
          "fixed inset-0 bg-noir/50 transition-opacity duration-250 ease-out motion-reduce:transition-none",
          isVisible ? "opacity-100" : "opacity-0",
        ].join(" ")}
        onClick={onClose}
        aria-hidden="true"
      />

      <nav
        className={[
          "relative ml-auto flex h-full w-80 max-w-[85vw] flex-col border-l border-border bg-surface p-6 shadow-lg transition-transform duration-250 ease-out motion-reduce:transition-none",
          isVisible ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
          <Link
            to="/"
            onClick={onClose}
            className="inline-flex min-w-0 items-center gap-2 font-heading text-xl font-bold tracking-tight text-primary"
          >
            <img
              src="/images/logo.png"
              alt=""
              width={1638}
              height={907}
              aria-hidden="true"
              className="h-6 w-auto shrink-0 object-contain"
            />
            <span className="truncate">TechAvenue</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-primary transition-colors hover:bg-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex min-h-0 flex-1 flex-col gap-6">
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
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

          <div className="mt-auto shrink-0 space-y-2 border-t border-border pt-4">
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
    </div>,
    document.body
  );
}
