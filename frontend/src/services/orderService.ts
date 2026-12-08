// Protected order API helpers for placing orders and listing the authenticated user's order history.
import type {
  ApiSuccess,
  CreateOrderInput,
  Order,
  OrderData,
  OrdersData,
} from "@techavenue/shared";
import { api } from "./api";

export async function placeOrder(payload: CreateOrderInput): Promise<Order> {
  const response = await api.post<ApiSuccess<OrderData>>("/orders", payload);
  return response.data.data.order;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const response = await api.get<ApiSuccess<OrdersData>>("/orders");
  return response.data.data.orders;
}
