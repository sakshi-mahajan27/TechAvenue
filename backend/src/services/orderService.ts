import { randomBytes } from "node:crypto";
import {
  calculateOrderPricing,
  DELIVERY_OPTION_META,
  type Address,
  type CreateOrderInput,
  type DeliveryMethod,
  type Order,
  type OrderItem,
} from "@techavenue/shared";
import {
  createOrderInStore,
  findOrderByNumberInStore,
  findOrdersByUserIdInStore,
  findProductInMemory,
  findOrderByIdInStore,
} from "../store/memoryStore.js";
import { AppError } from "../utils/AppError.js";
import { generateId } from "../utils/generateId.js";

const FALLBACK_IMAGE = "/images/fallback_image.jpg";

function buildUniqueOrderNumber(date: Date): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");

  // Retry random hex suffix until unique against persisted orders
  while (true) {
    const suffix = randomBytes(4).toString("hex").toUpperCase();
    const candidate = `ORD-${yyyy}${mm}${dd}-${suffix}`;
    if (!findOrderByNumberInStore(candidate)) {
      return candidate;
    }
  }
}

function calculateEstimatedDeliveryDate(
  createdAt: Date,
  method: DeliveryMethod
): string {
  const estimated = new Date(createdAt.getTime());
  estimated.setUTCDate(
    estimated.getUTCDate() + DELIVERY_OPTION_META[method].estimatedDays
  );
  return estimated.toISOString();
}

// Trim optional fields and omit blank optional strings cleanly from persisted JSON
function normalizeAddress(address: CreateOrderInput["address"]): Address {
  const addressLine2 = address.addressLine2?.trim();
  const landmark = address.landmark?.trim();

  return {
    fullName: address.fullName.trim(),
    email: address.email.trim().toLowerCase(),
    phone: address.phone.trim(),
    addressLine1: address.addressLine1.trim(),
    ...(addressLine2 ? { addressLine2 } : {}),
    ...(landmark ? { landmark } : {}),
    city: address.city.trim(),
    state: address.state.trim(),
    postalCode: address.postalCode.trim(),
    country: "India",
  };
}

/**
 * Creates a persisted order using authoritative server-side product prices and pricing rules.
 * Any client-supplied prices or totals are ignored.
 */
export function createOrder(userId: string, input: CreateOrderInput): Order {
  // Collapse duplicate product entries so pricing iterates over unique product IDs cleanly
  const aggregatedQuantities = new Map<string, number>();

  for (const item of input.items) {
    const productId = item.productId.trim();
    aggregatedQuantities.set(
      productId,
      (aggregatedQuantities.get(productId) ?? 0) + item.quantity
    );
  }

  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  for (const [productId, quantity] of aggregatedQuantities.entries()) {
    const product = findProductInMemory(productId);
    if (!product) {
      throw new AppError(
        `Product '${productId}' is no longer available.`,
        400
      );
    }

    orderItems.push({
      productId: product.id,
      name: product.name,
      image: product.images[0] ?? FALLBACK_IMAGE,
      unitPrice: product.price,
      quantity,
    });

    subtotal += product.price * quantity;
  }

  if (orderItems.length === 0) {
    throw new AppError("Cart must contain at least one valid product.", 400);
  }

  const deliveryMethod: DeliveryMethod = input.deliveryMethod ?? "standard";
  const pricing = calculateOrderPricing(subtotal, deliveryMethod);
  const createdAt = new Date();
  const id = generateId();

  const order: Order = {
    id,
    orderNumber: buildUniqueOrderNumber(createdAt),
    userId,
    items: orderItems,
    address: normalizeAddress(input.address),
    deliveryMethod,
    paymentMethod: input.paymentMethod ?? "cod",
    subtotal: pricing.subtotal,
    tax: pricing.tax,
    deliveryCharge: pricing.deliveryCharge,
    discount: pricing.discount,
    total: pricing.total,
    estimatedDeliveryDate: calculateEstimatedDeliveryDate(
      createdAt,
      deliveryMethod
    ),
    status: "placed",
    createdAt: createdAt.toISOString(),
  };

  return createOrderInStore(order);
}

export function getOrdersForUser(userId: string): Order[] {
  return findOrdersByUserIdInStore(userId);
}

/**
 * Returns an order only if it belongs to the requesting user; rejects cross-user access with 403.
 */
export function getOrderByIdForUser(orderId: string, userId: string): Order {
  const order = findOrderByIdInStore(orderId);
  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  if (order.userId !== userId) {
    throw new AppError(
      "You do not have permission to view this order.",
      403
    );
  }

  return order;
}
