// Storefront landing page: loads homepage categories/featured items concurrently and renders merchandising sections.
import { useCallback, useEffect, useState } from "react";
import type {
  ApiSuccess,
  CategoriesData,
  Product,
  ProductCategory,
  ProductListData,
} from "@techavenue/shared";
import { api } from "../services/api";
import { HeroSection } from "../components/home/HeroSection";
import { CategorySection } from "../components/home/CategorySection";
import { FeaturedProducts } from "../components/home/FeaturedProducts";
import { PromotionalBanner } from "../components/home/PromotionalBanner";
import { StoreBenefits } from "../components/home/StoreBenefits";
import { useRestoreScroll } from "../hooks/useRestoreScroll";

interface HomeSectionState<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
}

export function HomePage() {
  const [categoriesState, setCategoriesState] = useState<
    HomeSectionState<ProductCategory[]>
  >({
    data: [],
    isLoading: true,
    error: null,
  });

  const [featuredState, setFeaturedState] = useState<
    HomeSectionState<Product[]>
  >({
    data: [],
    isLoading: true,
    error: null,
  });

  // Fetches category cards displayed in the Shop by Category grid
  const fetchCategories = useCallback(async () => {
    setCategoriesState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.get<ApiSuccess<CategoriesData>>(
        "/products/categories"
      );
      setCategoriesState({
        data: response.data.data.categories,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load product categories.";
      setCategoriesState({
        data: [],
        isLoading: false,
        error: message,
      });
    }
  }, []);

  // Fetches curated featured products displayed below the category grid
  const fetchFeaturedProducts = useCallback(async () => {
    setFeaturedState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await api.get<ApiSuccess<ProductListData>>("/products", {
        params: { featured: "true" },
      });
      setFeaturedState({
        data: response.data.data.products,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load featured products.";
      setFeaturedState({
        data: [],
        isLoading: false,
        error: message,
      });
    }
  }, []);

  // Load categories and featured catalog items on initial mount
  useEffect(() => {
    void fetchCategories();
    void fetchFeaturedProducts();
  }, [fetchCategories, fetchFeaturedProducts]);

  // Restore previous scroll offset only after both async sections finish rendering
  useRestoreScroll(!categoriesState.isLoading && !featuredState.isLoading);

  return (
    <>
      <HeroSection />

      <CategorySection
        categories={categoriesState.data}
        isLoading={categoriesState.isLoading}
        error={categoriesState.error}
        onRetry={() => void fetchCategories()}
      />

      <FeaturedProducts
        products={featuredState.data}
        isLoading={featuredState.isLoading}
        error={featuredState.error}
        onRetry={() => void fetchFeaturedProducts()}
      />

      <PromotionalBanner />

      <StoreBenefits />
    </>
  );
}
