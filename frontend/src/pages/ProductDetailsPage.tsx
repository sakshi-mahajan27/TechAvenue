// Product detail view: fetches product specs by route ID, manages cart quantity controls, and restores shop return context.
import { useCallback, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBagShopping,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { calculateDiscountPercentage } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  addToCart,
  decrementQuantity,
  incrementQuantity,
  selectCartItemQuantity,
} from "../store/slices/cartSlice";
import {
  clearSelectedProduct,
  loadProductById,
  resetProductFilters,
  selectProductDetailError,
  selectProductDetailLoading,
  selectSelectedProduct,
  setCategoryFilter,
} from "../store/slices/productSlice";
import { Loader } from "../components/common/Loader";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { QuantityControl } from "../components/common/QuantityControl";
import { StarRating } from "../components/common/StarRating";
import { DiscountBadge } from "../components/product/DiscountBadge";
import { ProductSpecifications } from "../components/product/ProductSpecifications";
import { formatCurrency } from "../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../utils/productImage";
import { parseProductReturnState } from "../utils/productNavigation";

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { from, scrollY } = parseProductReturnState(location.state);

  // Return to the originating listing preserving filters/scroll, or default safely to /shop
  const handleBack = () => {
    if (from) {
      navigate(from, {
        state: scrollY !== null ? { restoreScrollY: scrollY } : undefined,
      });
      return;
    }
    navigate("/shop");
  };

  const dispatch = useAppDispatch();
  const product = useAppSelector(selectSelectedProduct);
  const cartQuantity = useAppSelector((state) =>
    product ? selectCartItemQuantity(state, product.id) : 0
  );
  const isLoading = useAppSelector(selectProductDetailLoading);
  const error = useAppSelector(selectProductDetailError);

  // Dispatches the async thunk to load product details for the route parameter
  const fetchDetails = useCallback(() => {
    if (!id) {
      return;
    }
    void dispatch(loadProductById(id));
  }, [dispatch, id]);

  // Fetch product details on route ID change and reset selection when leaving
  useEffect(() => {
    fetchDetails();
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [fetchDetails, dispatch]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <Loader message="Loading product details..." fullHeight />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <ErrorState
          title="Product not found"
          message={
            error ??
            "The requested product could not be found in our catalogue."
          }
          onRetry={id ? () => void fetchDetails() : undefined}
        />
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-brand hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-md px-2 py-1"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" aria-hidden="true" />
            <span>{from ? "Back" : "Back to Shop"}</span>
          </button>
        </div>
      </div>
    );
  }

  const discountPercent = calculateDiscountPercentage(
    product.price,
    product.originalPrice
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <div className="mb-4">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-primary transition-colors duration-200 hover:border-brand hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="text-xs"
            aria-hidden="true"
          />
          <span>Back</span>
        </button>
      </div>

      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-secondary sm:text-sm"
      >
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" aria-hidden="true" />
        <Link
          to="/shop"
          onClick={() => {
            dispatch(resetProductFilters());
            dispatch(setCategoryFilter(product.category));
          }}
          className="hover:text-primary"
        >
          {product.category}
        </Link>
        <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" aria-hidden="true" />
        <span className="truncate text-primary">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl bg-surface p-4 sm:p-5 lg:mx-0">
            <img
              src={getPrimaryProductImage(product.images)}
              alt={product.name}
              onError={handleProductImageError}
              className="aspect-square w-full rounded-xl object-contain transition-transform duration-200 hover:scale-105"
            />
          </div>
        </div>

        <div className="flex flex-col justify-start lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {product.brand}
          </p>

          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            {product.name}
          </h1>

          <StarRating
            rating={product.rating}
            reviewCount={product.reviewCount}
            size="md"
            className="mt-3"
          />

          <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-border pb-6">
            <span className="font-heading text-3xl font-bold text-primary">
              {formatCurrency(product.price)}
            </span>
            {discountPercent > 0 && product.originalPrice && (
              <>
                <span className="text-base text-secondary line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                <DiscountBadge
                  price={product.price}
                  originalPrice={product.originalPrice}
                />
              </>
            )}
          </div>

          <p className="mt-6 text-base leading-relaxed text-secondary">
            {product.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {cartQuantity > 0 ? (
              <>
                <QuantityControl
                  value={cartQuantity}
                  min={0}
                  onDecrement={() => dispatch(decrementQuantity(product.id))}
                  onIncrement={() => dispatch(incrementQuantity(product.id))}
                />
              </>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={() =>
                  dispatch(addToCart({ product, quantity: 1 }))
                }
                className="flex-1 sm:flex-none sm:min-w-[210px]"
              >
                <FontAwesomeIcon icon={faBagShopping} aria-hidden="true" />
                <span>Add to Cart</span>
              </Button>
            )}
          </div>

          <ProductSpecifications specifications={product.specifications} />
        </div>
      </div>
    </div>
  );
}
