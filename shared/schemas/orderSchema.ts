import { z } from "zod";

// Shared Zod schemas ensuring identical shipping address and COD checkout validation on client and server.
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const INDIAN_PIN_REGEX = /^[1-9]\d{5}$/;

export const addressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be at most 100 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(
      INDIAN_MOBILE_REGEX,
      "Please enter a valid 10-digit Indian phone number"
    ),
  addressLine1: z
    .string()
    .trim()
    .min(3, "Address line 1 is required")
    .max(200, "Address line 1 must be at most 200 characters"),
  addressLine2: z
    .string()
    .trim()
    .max(200, "Address line 2 must be at most 200 characters")
    .optional(),
  landmark: z
    .string()
    .trim()
    .max(150, "Landmark must be at most 150 characters")
    .optional(),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(80, "City must be at most 80 characters"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(80, "State must be at most 80 characters"),
  postalCode: z
    .string()
    .trim()
    .regex(
      INDIAN_PIN_REGEX,
      "Please enter a valid 6-digit Indian PIN code"
    ),
  country: z
    .string()
    .trim()
    .refine(
      (value) => value.toLowerCase() === "india",
      "Delivery is currently available only within India"
    ),
});

export const orderItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
});

export const createOrderSchema = z.object({
  items: z
    .array(orderItemInputSchema)
    .min(1, "Cart must contain at least one item"),
  address: addressSchema,
  deliveryMethod: z.enum(["standard", "express"]).default("standard"),
  paymentMethod: z
    .literal("cod", "Only Cash on Delivery is supported right now")
    .default("cod"),
  // Optional client-displayed total used to catch outdated cart prices before confirming order
  expectedTotal: z.number().nonnegative().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;
export type OrderItemInput = z.infer<typeof orderItemInputSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
