import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { buildProductReturnState } from "../../utils/productNavigation";

export interface ProductLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  productId: string;
  children: ReactNode;
}

/**
 * Product navigation link capturing live scrollY on normal clicks for accurate Back restoration
 * while keeping right-click and modifier-click new-tab navigation native.
 */
export function ProductLink({
  productId,
  children,
  onClick,
  ...rest
}: ProductLinkProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const to = `/products/${encodeURIComponent(productId)}`;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    navigate(to, {
      state: buildProductReturnState(location, window.scrollY),
    });
  };

  return (
    <Link to={to} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
