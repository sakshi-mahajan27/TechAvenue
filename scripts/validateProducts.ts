import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PRODUCT_CATEGORIES,
  calculateDiscountPercentage,
  type Product,
} from "../shared/dist/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCTS_PATH = path.resolve(__dirname, "../backend/data/products.json");

const ALLOWED_CATEGORIES = new Set<string>(PRODUCT_CATEGORIES);

const raw = fs.readFileSync(PRODUCTS_PATH, "utf-8");
const products = JSON.parse(raw) as unknown[];

if (!Array.isArray(products)) {
  throw new Error("Dataset must be a JSON array.");
}

if (products.length !== 240) {
  throw new Error(`Expected 240 products, found ${products.length}.`);
}

const seenIds = new Set<string>();
const uniqueRatings = new Set<number>();
let minRating = Infinity;
let maxRating = -Infinity;
let minReviews = Infinity;
let maxReviews = -Infinity;
let discountedCount = 0;
let featuredCount = 0;

for (const item of products) {
  const product = item as Product & Record<string, unknown>;

  if (typeof product.id !== "string" || !product.id.trim()) {
    throw new Error("Product is missing a valid string id.");
  }
  if (seenIds.has(product.id)) {
    throw new Error(`Duplicate product id: ${product.id}`);
  }
  seenIds.add(product.id);

  if (!ALLOWED_CATEGORIES.has(product.category)) {
    throw new Error(`Invalid category on ${product.id}: ${product.category}`);
  }

  if (
    typeof product.price !== "number" ||
    !Number.isFinite(product.price) ||
    product.price <= 0
  ) {
    throw new Error(`Invalid price on ${product.id}`);
  }

  if (
    typeof product.rating !== "number" ||
    !Number.isFinite(product.rating) ||
    product.rating < 3.0 ||
    product.rating > 5.0 ||
    Math.round(product.rating * 10) !== product.rating * 10
  ) {
    throw new Error(`Invalid rating on ${product.id}: ${String(product.rating)}`);
  }

  if (
    typeof product.reviewCount !== "number" ||
    !Number.isInteger(product.reviewCount) ||
    product.reviewCount < 10 ||
    product.reviewCount > 2500
  ) {
    throw new Error(
      `Invalid reviewCount on ${product.id}: ${String(product.reviewCount)}`
    );
  }

  if ("discountPercentage" in product) {
    throw new Error(
      `Redundant discountPercentage field found on ${product.id}`
    );
  }

  if (!Array.isArray(product.images) || product.images.length === 0) {
    throw new Error(`Missing images on ${product.id}`);
  }

  uniqueRatings.add(product.rating);
  minRating = Math.min(minRating, product.rating);
  maxRating = Math.max(maxRating, product.rating);
  minReviews = Math.min(minReviews, product.reviewCount);
  maxReviews = Math.max(maxReviews, product.reviewCount);

  if (product.featured) {
    featuredCount += 1;
  }
  if (calculateDiscountPercentage(product.price, product.originalPrice) > 0) {
    discountedCount += 1;
  }
}

console.log(
  JSON.stringify(
    {
      status: "PASS",
      totalProducts: products.length,
      featuredCount,
      discountedCount,
      ratingRange: [minRating, maxRating],
      uniqueRatings: uniqueRatings.size,
      reviewCountRange: [minReviews, maxReviews],
    },
    null,
    2
  )
);
