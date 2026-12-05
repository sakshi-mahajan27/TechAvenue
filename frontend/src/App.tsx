import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faExclamationTriangle,
  faRotateRight,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import type { ApiSuccess, HealthData } from "@techavenue/shared";
import { api } from "./services/api";

type HealthState =
  | { status: "loading" }
  | { status: "connected"; data: HealthData }
  | { status: "error"; message: string };

export function App() {
  const [health, setHealth] = useState<HealthState>({ status: "loading" });

  const checkHealth = async () => {
    setHealth({ status: "loading" });
    try {
      const response = await api.get<ApiSuccess<HealthData>>("/health");
      setHealth({ status: "connected", data: response.data.data });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to reach backend API";
      setHealth({ status: "error", message });
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#080808] flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-xl border border-[#E8E8E8] bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E8E8E8] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9F1239]">
              Phase 01 · Project Initialization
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
          Full-stack TypeScript monorepo powered by React, Vite, Tailwind CSS,
          and Express without a database.
        </p>

        <div className="mt-6 rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-[#080808]">
              Backend API Health (<code>/api/health</code>)
            </span>

            {health.status === "loading" && (
              <span className="inline-flex items-center gap-2 text-sm text-[#666666]">
                <FontAwesomeIcon icon={faSpinner} spin />
                Checking...
              </span>
            )}

            {health.status === "connected" && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#15803D]">
                <FontAwesomeIcon icon={faCheckCircle} />
                Status: {health.data.status}
              </span>
            )}

            {health.status === "error" && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#B91C1C]">
                <FontAwesomeIcon icon={faExclamationTriangle} />
                {health.message}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end">
          <button
            type="button"
            onClick={() => void checkHealth()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9F1239] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#881337] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] focus-visible:ring-offset-2"
          >
            <FontAwesomeIcon icon={faRotateRight} />
            Recheck Connection
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;
