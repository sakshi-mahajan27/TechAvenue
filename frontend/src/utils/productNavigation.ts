import type { Location } from "react-router-dom";

// Helpers for preserving return route and scroll position when navigating to product details.
export interface ProductNavigationState {
  from?: string;
  scrollY?: number;
  restoreScrollY?: number;
}

/**
 * Validates that a return path is a safe internal route, blocking protocol-relative redirects.
 */
export function isSafeInternalRoute(route: unknown): route is string {
  return (
    typeof route === "string" &&
    route.startsWith("/") &&
    !route.startsWith("//") &&
    !route.includes("\\")
  );
}

export function buildProductReturnState(
  location: Pick<Location, "pathname" | "search">,
  scrollY: number
): ProductNavigationState {
  return {
    from: `${location.pathname}${location.search}`,
    scrollY: Number.isFinite(scrollY) && scrollY >= 0 ? scrollY : 0,
  };
}

export function parseProductReturnState(state: unknown): {
  from: string | null;
  scrollY: number | null;
} {
  if (!state || typeof state !== "object") {
    return { from: null, scrollY: null };
  }

  const candidate = state as ProductNavigationState;
  const from = isSafeInternalRoute(candidate.from) ? candidate.from : null;
  const scrollY =
    typeof candidate.scrollY === "number" &&
    Number.isFinite(candidate.scrollY) &&
    candidate.scrollY >= 0
      ? candidate.scrollY
      : null;

  return { from, scrollY };
}

export function parseRestoreScrollY(state: unknown): number | null {
  if (!state || typeof state !== "object") {
    return null;
  }

  const candidate = state as ProductNavigationState;
  if (
    typeof candidate.restoreScrollY === "number" &&
    Number.isFinite(candidate.restoreScrollY) &&
    candidate.restoreScrollY >= 0
  ) {
    return candidate.restoreScrollY;
  }

  return null;
}
