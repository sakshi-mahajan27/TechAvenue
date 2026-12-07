// Standard JSON response envelopes returned by all backend API endpoints.
import type { Order } from "./order.js";

export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

export interface OrderData {
  order: Order;
}

export interface OrdersData {
  orders: Order[];
}
