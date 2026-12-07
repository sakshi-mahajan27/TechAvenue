import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { BackToTop } from "../common/BackToTop";

export interface MainLayoutProps {
  children?: ReactNode;
}

const supportsViewTransition = () =>
  typeof document !== "undefined" &&
  "startViewTransition" in document &&
  typeof (document as Document & { startViewTransition?: unknown })
    .startViewTransition === "function";

export function MainLayout({ children }: MainLayoutProps) {
  const { pathname } = useLocation();
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const previousPathnameRef = useRef(pathname);
  const useCssFallbackOnRoute = !supportsViewTransition();

  useLayoutEffect(() => {
    const previousPathname = previousPathnameRef.current;
    previousPathnameRef.current = pathname;

    if (previousPathname === pathname || !useCssFallbackOnRoute) {
      return;
    }

    const element = pageContainerRef.current;
    if (!element) {
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Force reflow so browsers without View Transitions replay the fallback entrance animation
    element.classList.remove("animate-page-enter");
    void element.offsetWidth;
    element.classList.add("animate-page-enter");
  }, [pathname, useCssFallbackOnRoute]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-primary transition-colors duration-200">
      <Navbar />
      <main
        style={{ viewTransitionName: "page-content" }}
        className="flex-1 overflow-x-clip"
      >
        <div
          ref={pageContainerRef}
          className={useCssFallbackOnRoute ? "animate-page-enter" : undefined}
        >
          {children ?? <Outlet />}
        </div>
      </main>
      <Footer />
      <BackToTop />
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "var(--color-surface)",
            color: "var(--color-primary)",
            border: "1px solid var(--color-border)",
            borderRadius: "0.75rem",
            fontSize: "0.875rem",
            fontWeight: 500,
          },
          success: {
            iconTheme: {
              primary: "var(--color-success)",
              secondary: "var(--color-surface)",
            },
          },
          error: {
            iconTheme: {
              primary: "var(--color-error)",
              secondary: "var(--color-surface)",
            },
          },
        }}
      />
    </div>
  );
}
