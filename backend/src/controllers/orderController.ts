import type { Request, Response } from "express";
import {
  createOrderSchema,
  type ApiSuccess,
  type OrderData,
  type OrdersData,
} from "@techavenue/shared";
import { parseWithSchema } from "../middleware/validate.js";
import * as orderService from "../services/orderService.js";
import { AppError } from "../utils/AppError.js";

export function createOrder(
  req: Request,
  res: Response<ApiSuccess<OrderData>>
): void {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const input = parseWithSchema(
    createOrderSchema,
    req.body,
    "Please correct the checkout details"
  );

  const order = orderService.createOrder(req.user.id, input);

  res.status(201).json({
    success: true,
    message: "Order placed successfully.",
    data: { order },
  });
}

export function listOrders(
  req: Request,
  res: Response<ApiSuccess<OrdersData>>
): void {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const orders = orderService.getOrdersForUser(req.user.id);

  res.status(200).json({
    success: true,
    data: { orders },
  });
}

export function getOrderById(
  req: Request,
  res: Response<ApiSuccess<OrderData>>
): void {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const rawId = req.params.id;
  const orderId = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!orderId || !orderId.trim()) {
    throw new AppError("Order ID is required.", 400);
  }

  const order = orderService.getOrderByIdForUser(orderId.trim(), req.user.id);

  res.status(200).json({
    success: true,
    data: { order },
  });
}
