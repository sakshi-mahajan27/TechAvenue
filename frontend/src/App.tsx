import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  Route,
  Router,
  Routes,
  UNSAFE_createBrowserHistory,
} from "react-router-dom";
import { useAppDispatch } from "./store/hooks";
import { restoreSession } from "./store/slices/authSlice";
import { MainLayout } from "./components/layout/MainLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { ShopPage } from "./pages/ShopPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { DeliveryPage } from "./pages/DeliveryPage";
import { PaymentPage } from "./pages/PaymentPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProfilePage } from "./pages/ProfilePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { parseRestoreScrollY } from "./utils/productNavigation";

// Wraps React Router with the native View Transitions API where supported.
function ViewTransitionRouter({ children }: { children: ReactNode }) {
  const historyRef = useRef<ReturnType<
    typeof UNSAFE_createBrowserHistory
  > | null>(null);
  if (historyRef.current === null) {
    historyRef.current = UNSAFE_createBrowserHistory({
      window,
      v5Compat: true,
    });
  }

  const history = historyRef.current;
  const [state, setState] = useState({
    action: history.action,
    location: history.location,
  });
  const currentPathnameRef = useRef(state.location.pathname);

  useLayoutEffect(() => {
    return history.listen((nextState) => {
      const nextPathname = nextState.location.pathname;
      const isRouteChange = nextPathname !== currentPathnameRef.current;
      currentPathnameRef.current = nextPathname;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Skip scroll-to-top when returning from product details with a saved scroll offset
      const restoreScrollY = parseRestoreScrollY(nextState.location.state);
      const targetScrollY = restoreScrollY ?? 0;

      if (
        isRouteChange &&
        !prefersReducedMotion &&
        typeof document.startViewTransition === "function"
      ) {
        document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              queueMicrotask(() => {
                flushSync(() => {
                  window.scrollTo({
                    top: targetScrollY,
                    left: 0,
                    behavior: "auto",
                  });
                  setState(nextState);
                });
                resolve();
              });
            })
        );
        return;
      }

      setState(nextState);
    });
  }, [history]);

  return (
    <Router
      location={state.location}
      navigationType={state.action}
      navigator={history}
    >
      {children}
    </Router>
  );
}

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(restoreSession());

    // Fade out the pre-React #initial-loader once initial hydration mounts
    const initialLoader = document.getElementById("initial-loader");
    if (!initialLoader) {
      return;
    }

    let timeoutId: number | undefined;
    const frameId = window.requestAnimationFrame(() => {
      initialLoader.classList.add("is-fading-out");
      const removeLoader = () => {
        initialLoader.remove();
      };
      initialLoader.addEventListener("transitionend", removeLoader, {
        once: true,
      });
      timeoutId = window.setTimeout(removeLoader, 400);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [dispatch]);

  return (
    <ViewTransitionRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/delivery" element={<DeliveryPage />} />
            <Route path="/checkout/payment" element={<PaymentPage />} />
            <Route path="/orders/:id" element={<OrderConfirmationPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ViewTransitionRouter>
  );
}

export default App;
