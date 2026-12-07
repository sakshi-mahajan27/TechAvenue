import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import {
  selectAuthInitialized,
  selectIsAuthenticated,
} from "../store/slices/authSlice";
import { Loader } from "../components/common/Loader";

export function ProtectedRoute() {
  const location = useLocation();
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  // Wait for initial cookie session check before redirecting so reloads stay on protected routes
  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <Loader message="Verifying your session..." fullHeight />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
