import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Order, Product, User } from "@techavenue/shared";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../../data");
const PRODUCTS_DATA_PATH = path.join(DATA_DIR, "products.json");
const USERS_DATA_PATH = path.join(DATA_DIR, "users.json");
const ORDERS_DATA_PATH = path.join(DATA_DIR, "orders.json");

export interface StoredUser extends User {
  passwordHash: string;
}

let loadedProducts: Product[] = [];
const productByIdMap = new Map<string, Product>();

export const users = new Map<string, StoredUser>();
const userIdByEmail = new Map<string, string>();
let usersLoaded = false;

export const orders = new Map<string, Order>();
let ordersLoaded = false;

function readJsonArrayFile<T>(filePath: string, label: string): T[] {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, "[]\n", "utf-8");
    return [];
  }

  const raw = fs.readFileSync(filePath, "utf-8").trim();
  if (!raw) {
    return [];
  }

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`Invalid ${label} dataset format: expected a JSON array.`);
  }

  return parsed as T[];
}

function writeJsonArrayAtomic<T>(filePath: string, items: T[]): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(items, null, 2)}\n`, "utf-8");
  fs.renameSync(tempPath, filePath);
}

function saveUsersToFile(): void {
  writeJsonArrayAtomic(USERS_DATA_PATH, Array.from(users.values()));
}

function saveOrdersToFile(): void {
  writeJsonArrayAtomic(ORDERS_DATA_PATH, Array.from(orders.values()));
}

export function loadProductsIntoMemory(): Product[] {
  if (!fs.existsSync(PRODUCTS_DATA_PATH)) {
    throw new Error(`Product dataset not found at ${PRODUCTS_DATA_PATH}`);
  }

  const products = readJsonArrayFile<Product>(PRODUCTS_DATA_PATH, "product");
  productByIdMap.clear();

  for (const product of products) {
    productByIdMap.set(product.id, product);
  }

  loadedProducts = products;
  return loadedProducts;
}

export function getLoadedProducts(): Product[] {
  if (loadedProducts.length === 0) {
    return loadProductsIntoMemory();
  }
  return loadedProducts;
}

export function findProductInMemory(id: string): Product | undefined {
  if (loadedProducts.length === 0) {
    loadProductsIntoMemory();
  }
  return productByIdMap.get(id);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function loadUsersFromFile(): StoredUser[] {
  const records = readJsonArrayFile<StoredUser>(USERS_DATA_PATH, "users");
  users.clear();
  userIdByEmail.clear();

  for (const record of records) {
    const normalized = normalizeEmail(record.email);
    const stored: StoredUser = {
      ...record,
      email: normalized,
    };
    users.set(stored.id, stored);
    userIdByEmail.set(normalized, stored.id);
  }

  usersLoaded = true;
  return Array.from(users.values());
}

function ensureUsersLoaded(): void {
  if (!usersLoaded) {
    loadUsersFromFile();
  }
}

export function createUserInMemory(user: StoredUser): StoredUser {
  ensureUsersLoaded();
  const normalized = normalizeEmail(user.email);
  const stored: StoredUser = {
    ...user,
    email: normalized,
  };
  users.set(stored.id, stored);
  userIdByEmail.set(normalized, stored.id);
  saveUsersToFile();
  return stored;
}

export function updateUserInStore(
  id: string,
  updates: Partial<Omit<StoredUser, "id">>
): StoredUser | undefined {
  ensureUsersLoaded();
  const existing = users.get(id);
  if (!existing) {
    return undefined;
  }

  const nextEmail = updates.email
    ? normalizeEmail(updates.email)
    : existing.email;

  if (nextEmail !== existing.email) {
    userIdByEmail.delete(existing.email);
    userIdByEmail.set(nextEmail, id);
  }

  const updated: StoredUser = {
    ...existing,
    ...updates,
    id,
    email: nextEmail,
  };
  users.set(id, updated);
  saveUsersToFile();
  return updated;
}

export function deleteUserInStore(id: string): boolean {
  ensureUsersLoaded();
  const existing = users.get(id);
  if (!existing) {
    return false;
  }
  users.delete(id);
  userIdByEmail.delete(existing.email);
  saveUsersToFile();
  return true;
}

export function findUserByIdInMemory(id: string): StoredUser | undefined {
  ensureUsersLoaded();
  return users.get(id);
}

export function findUserByEmailInMemory(email: string): StoredUser | undefined {
  ensureUsersLoaded();
  const userId = userIdByEmail.get(normalizeEmail(email));
  return userId ? users.get(userId) : undefined;
}

export function sanitizeUser(stored: StoredUser): User {
  return {
    id: stored.id,
    firstName: stored.firstName,
    lastName: stored.lastName,
    email: stored.email,
    phone: stored.phone,
    createdAt: stored.createdAt,
  };
}

export function loadOrdersFromFile(): Order[] {
  const records = readJsonArrayFile<Order>(ORDERS_DATA_PATH, "orders");
  orders.clear();

  for (const order of records) {
    orders.set(order.id, order);
  }

  ordersLoaded = true;
  return Array.from(orders.values());
}

function ensureOrdersLoaded(): void {
  if (!ordersLoaded) {
    loadOrdersFromFile();
  }
}

export function createOrderInStore(order: Order): Order {
  ensureOrdersLoaded();
  orders.set(order.id, order);
  saveOrdersToFile();
  return order;
}

export function updateOrderInStore(
  id: string,
  updates: Partial<Omit<Order, "id" | "userId">>
): Order | undefined {
  ensureOrdersLoaded();
  const existing = orders.get(id);
  if (!existing) {
    return undefined;
  }
  const updated: Order = {
    ...existing,
    ...updates,
    id: existing.id,
    userId: existing.userId,
  };
  orders.set(id, updated);
  saveOrdersToFile();
  return updated;
}

export function deleteOrderInStore(id: string): boolean {
  ensureOrdersLoaded();
  const removed = orders.delete(id);
  if (removed) {
    saveOrdersToFile();
  }
  return removed;
}

export function findOrderByIdInStore(id: string): Order | undefined {
  ensureOrdersLoaded();
  return orders.get(id);
}

export function findOrderByNumberInStore(
  orderNumber: string
): Order | undefined {
  ensureOrdersLoaded();
  for (const order of orders.values()) {
    if (order.orderNumber === orderNumber) {
      return order;
    }
  }
  return undefined;
}

export function findOrdersByUserIdInStore(userId: string): Order[] {
  ensureOrdersLoaded();
  return Array.from(orders.values())
    .filter((order) => order.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}
