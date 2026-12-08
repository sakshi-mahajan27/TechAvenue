// Storefront landing page: ensures catalogue is loaded in Redux and derives categories & featured items.
import { useEffect, useMemo } from "react";
import { PRODUCT_CATEGORIES } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  loadProducts,
  selectProducts,
  selectProductsError,
  selectProductsListStatus,
} from "../store/slices/productSlice";
import { HeroSection } from "../components/home/HeroSection";
import { CategorySection } from "../components/home/CategorySection";
import { FeaturedProducts } from "../components/home/FeaturedProducts";
import { PromotionalBanner } from "../components/home/PromotionalBanner";
import { StoreBenefits } from "../components/home/StoreBenefits";
import { useRestoreScroll } from "../hooks/useRestoreScroll";

export function HomePage() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const listStatus = useAppSelector(selectProductsListStatus);
  const error = useAppSelector(selectProductsError);

  const isLoading = listStatus === "idle" || listStatus === "loading";

  // Fetch complete catalogue once per session when not yet loaded
  useEffect(() => {
    if (listStatus === "idle") {
      void dispatch(loadProducts());
    }
  }, [listStatus, dispatch]);

  // Restore previous scroll offset once catalogue sections are rendered
  useRestoreScroll(!isLoading);

  const categories = useMemo(
    () =>
      PRODUCT_CATEGORIES.filter((category) =>
        products.some((product) => product.category === category)
      ),
    [products]
  );

  const featuredProducts = useMemo(
    () => products.filter((product) => product.featured),
    [products]
  );

  const handleRetry = () => {
    void dispatch(loadProducts());
  };

  return (
    <>
      <HeroSection />

      <CategorySection
        categories={categories}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
      />

      <FeaturedProducts
        products={featuredProducts}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
      />

      <PromotionalBanner />

      <StoreBenefits />
    </>
  );
}
