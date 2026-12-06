import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { parseRestoreScrollY } from "../../utils/productNavigation";

export function ScrollToTop() {
  const { pathname, state } = useLocation();

  useLayoutEffect(() => {
    const restoreScrollY = parseRestoreScrollY(state);
    if (restoreScrollY !== null) {
      const frameId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: restoreScrollY, left: 0, behavior: "auto" });
      });
      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return undefined;
  }, [pathname, state]);

  return null;
}
