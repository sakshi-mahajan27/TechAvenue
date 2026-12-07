// Protected order API helpers with AbortSignal support for route cleanup.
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

export async function fetchOrderById(
  id: string,
  signal?: AbortSignal
): Promise<Order> {
  const response = await api.get<ApiSuccess<OrderData>>(
    `/orders/${encodeURIComponent(id)}`,
    { signal }
  );
  return response.data.data.order;
}

export async function fetchMyOrders(signal?: AbortSignal): Promise<Order[]> {
  const response = await api.get<ApiSuccess<OrdersData>>("/orders", {
    signal,
  });
  return response.data.data.orders;
}
