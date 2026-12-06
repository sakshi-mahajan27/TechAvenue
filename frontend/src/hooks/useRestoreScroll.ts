import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { parseRestoreScrollY } from "../utils/productNavigation";

/**
 * Restores a previously saved vertical scroll position after asynchronous page content finishes loading.
 */
export function useRestoreScroll(isReady: boolean): void {
  const location = useLocation();
  const pendingScrollYRef = useRef<number | null>(null);

  useEffect(() => {
    const restoreY = parseRestoreScrollY(location.state);
    if (restoreY !== null) {
      pendingScrollYRef.current = restoreY;
    }
  }, [location.key, location.state]);

  useEffect(() => {
    if (!isReady || pendingScrollYRef.current === null) {
      return;
    }

    const targetY = pendingScrollYRef.current;
    pendingScrollYRef.current = null;

    const frameId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: targetY, left: 0, behavior: "auto" });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [isReady]);
}
