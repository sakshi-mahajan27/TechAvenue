// Floating scroll-to-top button revealed once the viewport passes the fold threshold.
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUp } from "@fortawesome/free-solid-svg-icons";

const SCROLL_THRESHOLD_PX = 400;

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  // Track vertical scroll position using a passive listener for smooth performance
  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > SCROLL_THRESHOLD_PX);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-20 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-primary shadow-md transition-all duration-200 hover:border-brand hover:bg-brand hover:text-button-text focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:right-6"
    >
      <FontAwesomeIcon icon={faArrowUp} className="text-sm" aria-hidden="true" />
    </button>
  );
}
