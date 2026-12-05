import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faBoxOpen } from "@fortawesome/free-solid-svg-icons";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  logoutUser,
  selectAuthLoading,
  selectAuthUser,
} from "../store/slices/authSlice";
import { ProfileDetails } from "../components/profile/ProfileDetails";

export function ProfilePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isLoggingOut = useAppSelector(selectAuthLoading);

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
      <ProfileDetails
        user={user}
        isLoggingOut={isLoggingOut}
        onLogout={() => void handleLogout()}
      />

      <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-xl font-bold text-primary">
              Your Orders
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-button-text transition-colors hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span>Browse Electronics</span>
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-background p-4 text-sm text-secondary">
          <FontAwesomeIcon icon={faBoxOpen} className="text-lg" aria-hidden="true" />
          <span>No orders placed yet.</span>
        </div>
      </section>
    </div>
  );
}
