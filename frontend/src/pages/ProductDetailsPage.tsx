import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBagShopping,
  faCheck,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addToCart } from "../store/slices/cartSlice";
import {
  clearSelectedProduct,
  loadProductById,
  selectProductDetailError,
  selectProductDetailLoading,
  selectSelectedProduct,
} from "../store/slices/productSlice";
import { Loader } from "../components/common/Loader";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { QuantityControl } from "../components/common/QuantityControl";
import { ProductSpecifications } from "../components/product/ProductSpecifications";
import { formatCurrency } from "../utils/formatCurrency";
import {
  getPrimaryProductImage,
  handleProductImageError,
} from "../utils/productImage";

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const dispatch = useAppDispatch();
  const product = useAppSelector(selectSelectedProduct);
  const isLoading = useAppSelector(selectProductDetailLoading);
  const error = useAppSelector(selectProductDetailError);

  const fetchDetails = useCallback(() => {
    if (!id) {
      return undefined;
    }
    return dispatch(loadProductById(id));
  }, [dispatch, id]);

  useEffect(() => {
    setQuantity(1);
    const promise = fetchDetails();
    return () => {
      promise?.abort();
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
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xs" aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </div>
    );
  }

  const hasDiscount =
    product.originalPrice !== undefined && product.originalPrice > product.price;
  const discountPercent = hasDiscount && product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-secondary sm:text-sm"
      >
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" aria-hidden="true" />
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-primary"
        >
          {product.category}
        </Link>
        <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" aria-hidden="true" />
        <span className="truncate text-primary">{product.name}</span>
      </nav>

      {/* Main Details Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl bg-surface p-4 sm:p-5 lg:mx-0">
            <img
              src={getPrimaryProductImage(product.images)}
              alt={product.name}
              onError={handleProductImageError}
              className="aspect-square w-full rounded-xl object-contain"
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

          <div className="mt-5 flex flex-wrap items-baseline gap-3 border-b border-border pb-6">
            <span className="font-heading text-3xl font-bold text-primary">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && product.originalPrice && (
              <>
                <span className="text-base text-secondary line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                {discountPercent > 0 && (
                  <span className="rounded-md bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                    {discountPercent}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          <p className="mt-6 text-base leading-relaxed text-secondary">
            {product.description}
          </p>

          {/* Quantity Controls + Add to Cart */}
          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <QuantityControl
                value={quantity}
                min={1}
                onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                onIncrement={() => setQuantity((q) => q + 1)}
              />

              <Button
                variant={addedFeedback ? "secondary" : "primary"}
                size="lg"
                onClick={() => {
                  dispatch(addToCart({ productId: product.id, quantity }));
                  setAddedFeedback(true);
                  if (feedbackTimerRef.current !== null) {
                    window.clearTimeout(feedbackTimerRef.current);
                  }
                  feedbackTimerRef.current = window.setTimeout(() => {
                    setAddedFeedback(false);
                    feedbackTimerRef.current = null;
                  }, 2200);
                }}
                className="flex-1 sm:flex-none sm:min-w-[210px]"
              >
                <FontAwesomeIcon
                  icon={addedFeedback ? faCheck : faBagShopping}
                  aria-hidden="true"
                />
                <span>{addedFeedback ? "Added to Cart" : "Add to Cart"}</span>
              </Button>
            </div>

            {addedFeedback && (
              <p className="text-sm text-secondary" role="status">
                Added {quantity} {quantity === 1 ? "item" : "items"} to your cart.{" "}
                <Link
                  to="/cart"
                  className="font-medium text-accent hover:underline"
                >
                  View Cart
                </Link>
              </p>
            )}
          </div>

          <ProductSpecifications specifications={product.specifications} />
        </div>
      </div>
    </div>
  );
}
