// Shared shipping address, delivery/payment option, and persisted order types.
export interface Address {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
}

export type DeliveryMethod = "standard" | "express";

export type PaymentMethod = "cod";

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  address: Address;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  couponCode?: string;
  estimatedDeliveryDate: string;
  status: "placed";
  createdAt: string;
}
