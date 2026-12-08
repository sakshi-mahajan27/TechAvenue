// Authenticated user profile page displaying account details and past order history.
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import type { Order } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  logoutUser,
  selectAuthLoading,
  selectAuthUser,
} from "../store/slices/authSlice";
import * as orderService from "../services/orderService";
import { getApiErrorMessage } from "../utils/errorHandler";
import { ProfileDetails } from "../components/profile/ProfileDetails";
import { OrderHistory } from "../components/profile/OrderHistory";

export function ProfilePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isLoggingOut = useAppSelector(selectAuthLoading);

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Loads the authenticated user's order history with unmount state safety
  const loadOrders = useCallback(
    async (isCancelled: () => boolean = () => false) => {
      setIsLoadingOrders(true);
      setOrdersError(null);

      try {
        const fetchedOrders = await orderService.fetchMyOrders();
        if (isCancelled()) {
          return;
        }
        setOrders(fetchedOrders);
      } catch (err) {
        if (isCancelled()) {
          return;
        }
        const message = getApiErrorMessage(
          err,
          "Unable to load your order history."
        );
        setOrdersError(message);
        toast.error(message, { id: "orders-fetch-error" });
      } finally {
        if (!isCancelled()) {
          setIsLoadingOrders(false);
        }
      }
    },
    []
  );

  // Fetch user orders whenever an authenticated profile is active
  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;
    void loadOrders(() => cancelled);

    return () => {
      cancelled = true;
    };
  }, [user, loadOrders]);

  if (!user) {
    return null;
  }

  // Signs the user out and redirects to the login screen replacing history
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

      <OrderHistory
        orders={orders}
        isLoading={isLoadingOrders}
        error={ordersError}
        onRetry={() => {
          void loadOrders();
        }}
      />
    </div>
  );
}
