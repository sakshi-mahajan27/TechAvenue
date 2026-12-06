import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCTS_PATH = path.resolve(__dirname, "../backend/data/products.json");

interface RawProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  reviewCount?: number;
  images: string[];
  specifications: Record<string, string>;
  featured: boolean;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isValidRating(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 3.0 &&
    value <= 5.0 &&
    Math.round(value * 10) === value * 10
  );
}

function isValidReviewCount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 10 &&
    value <= 2500
  );
}

function deriveRating(id: string, featured: boolean): number {
  const seed = hashSeed(`${id}:rating`);
  if (featured) {
    // 4.3 to 5.0 in 0.1 increments (8 buckets)
    const tenths = 43 + (seed % 8);
    return Number((tenths / 10).toFixed(1));
  }
  // 3.0 to 4.9 in 0.1 increments (20 buckets), slight realistic tilt toward 3.7-4.8 while keeping 3.0-3.6 represented
  const roll = seed % 100;
  if (roll < 20) {
    const tenths = 30 + (hashSeed(`${id}:low`) % 7); // 3.0 - 3.6
    return Number((tenths / 10).toFixed(1));
  }
  const tenths = 37 + (hashSeed(`${id}:mid`) % 13); // 3.7 - 4.9
  return Number((tenths / 10).toFixed(1));
}

function deriveReviewCount(id: string, featured: boolean): number {
  const seed = hashSeed(`${id}:reviews`);
  const base = featured ? 120 + (seed % 2381) : 10 + (seed % 1850);
  return Math.min(2500, Math.max(10, base));
}

const rawText = fs.readFileSync(PRODUCTS_PATH, "utf-8");
const products = JSON.parse(rawText) as RawProduct[];

let preservedRatings = 0;
let assignedRatings = 0;

const updated = products.map((product) => {
  const hasRating = isValidRating(product.rating);
  const hasReviewCount = isValidReviewCount(product.reviewCount);

  if (hasRating && hasReviewCount) {
    preservedRatings += 1;
  } else {
    assignedRatings += 1;
  }

  const nextRating = hasRating
    ? product.rating!
    : deriveRating(product.id, product.featured);
  const nextReviewCount = hasReviewCount
    ? product.reviewCount!
    : deriveReviewCount(product.id, product.featured);

  const {
    id,
    name,
    brand,
    category,
    description,
    price,
    originalPrice,
    images,
    specifications,
    featured,
  } = product;

  return {
    id,
    name,
    brand,
    category,
    description,
    price,
    ...(originalPrice !== undefined ? { originalPrice } : {}),
    rating: nextRating,
    reviewCount: nextReviewCount,
    images,
    specifications,
    featured,
  };
});

fs.writeFileSync(PRODUCTS_PATH, `${JSON.stringify(updated, null, 2)}\n`, "utf-8");

console.log(
  `Updated ${updated.length} products (${preservedRatings} preserved, ${assignedRatings} enriched).`
);
