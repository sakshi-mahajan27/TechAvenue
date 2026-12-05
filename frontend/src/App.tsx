import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faExclamationTriangle,
  faRotateRight,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import type { ApiSuccess, CategoriesData } from "@techavenue/shared";
import { api } from "./services/api";

type CatalogueState =
  | { status: "loading" }
  | {
      status: "connected";
      categoryCount: number;
      productCount: number;
    }
  | { status: "error"; message: string };

export function App() {
  const [state, setState] = useState<CatalogueState>({ status: "loading" });

  const loadCatalogue = async () => {
    setState({ status: "loading" });
    try {
      const categoriesRes = await api.get<ApiSuccess<CategoriesData>>(
        "/products/categories"
      );
      const categories = categoriesRes.data.data.categories;
      const productCount = categories.reduce((sum, cat) => sum + cat.count, 0);
      setState({
        status: "connected",
        categoryCount: categories.length,
        productCount,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to reach backend API";
      setState({ status: "error", message });
    }
  };

  useEffect(() => {
    void loadCatalogue();
  }, []);

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#080808] flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-xl border border-[#E8E8E8] bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E8E8E8] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9F1239]">
              Phase 02 · Product Dataset &amp; Catalogue APIs
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#080808]">
              TechAvenue<span className="text-[#9F1239]">.</span>
            </h1>
          </div>
          <span className="rounded-md bg-[#202020] px-3 py-1 text-xs font-medium text-[#FAFAFA]">
            Noir &amp; Ruby
          </span>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#666666]">
          Electronics catalogue API and 240-product dataset served from Express
          in-memory JSON store.
        </p>

        <div className="mt-6 space-y-3 rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-[#080808]">
              Catalogue API (<code>/api/products/categories</code>)
            </span>

            {state.status === "loading" && (
              <span className="inline-flex items-center gap-2 text-sm text-[#666666]">
                <FontAwesomeIcon icon={faSpinner} spin />
                Loading...
              </span>
            )}

            {state.status === "connected" && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#15803D]">
                <FontAwesomeIcon icon={faCheckCircle} />
                Connected
              </span>
            )}

            {state.status === "error" && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#B91C1C]">
                <FontAwesomeIcon icon={faExclamationTriangle} />
                {state.message}
              </span>
            )}
          </div>

          {state.status === "connected" && (
            <div className="flex items-center justify-between border-t border-[#E8E8E8] pt-3 text-sm">
              <span className="text-[#666666]">Catalogue loaded via API</span>
              <span className="font-medium text-[#080808]">
                {state.productCount} products across {state.categoryCount}{" "}
                categories
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end">
          <button
            type="button"
            onClick={() => void loadCatalogue()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9F1239] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#881337] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] focus-visible:ring-offset-2"
          >
            <FontAwesomeIcon icon={faRotateRight} />
            Reload Catalogue
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;
