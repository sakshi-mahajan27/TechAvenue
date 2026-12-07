// Product HTTP controllers: validate query/body schemas and expose catalogue endpoints.
import type { Request, Response } from "express";
import { z } from "zod";
import {
  PRODUCT_SORT_OPTIONS,
  type ApiSuccess,
  type BrandsData,
  type CategoriesData,
  type ProductBatchData,
  type ProductCategory,
  type ProductDetailData,
  type ProductListData,
} from "@techavenue/shared";
import { parseWithSchema } from "../middleware/validate.js";
import * as productService from "../services/productService.js";

// Resolves category strings case-insensitively against the canonical category list
const categoryStringSchema = z
  .string()
  .trim()
  .min(1, "Category cannot be empty")
  .transform((value, ctx): ProductCategory => {
    const resolved = productService.resolveProductCategory(value);
    if (!resolved) {
      ctx.addIssue({
        code: "custom",
        message: `Invalid category: ${value}`,
      });
      return z.NEVER;
    }
    return resolved;
  });

const optionalPriceSchema = z
  .string()
  .trim()
  .min(1, "Price filter cannot be empty")
  .transform((value, ctx): number => {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
      ctx.addIssue({
        code: "custom",
        message: "Price filter must be a non-negative number",
      });
      return z.NEVER;
    }
    return num;
  });

const optionalPositiveIntSchema = (fieldLabel: string, max?: number) =>
  z
    .string()
    .trim()
    .min(1, `${fieldLabel} cannot be empty`)
    .transform((value, ctx): number => {
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1 || (max !== undefined && num > max)) {
        ctx.addIssue({
          code: "custom",
          message:
            max !== undefined
              ? `${fieldLabel} must be an integer between 1 and ${max}`
              : `${fieldLabel} must be a positive integer`,
        });
        return z.NEVER;
      }
      return num;
    });

// Strict query validation prevents unknown parameters and contradictory price bounds
const productListQuerySchema = z
  .object({
    category: categoryStringSchema.optional(),
    brand: z.string().trim().min(1, "Brand cannot be empty").optional(),
    minPrice: optionalPriceSchema.optional(),
    maxPrice: optionalPriceSchema.optional(),
    search: z
      .string()
      .trim()
      .min(1, "Search query cannot be empty")
      .max(100, "Search query must be at most 100 characters")
      .optional(),
    sort: z
      .enum(PRODUCT_SORT_OPTIONS, {
        message: `sort must be one of: ${PRODUCT_SORT_OPTIONS.join(", ")}`,
      })
      .optional(),
    featured: z
      .enum(["true", "false"], {
        message: "featured must be 'true' or 'false'",
      })
      .transform((val) => val === "true")
      .optional(),
    page: optionalPositiveIntSchema("page").optional(),
    limit: optionalPositiveIntSchema("limit", 100).optional(),
  })
  .strict()
  .refine(
    (q) =>
      q.minPrice === undefined ||
      q.maxPrice === undefined ||
      q.minPrice <= q.maxPrice,
    {
      message: "minPrice cannot be greater than maxPrice",
      path: ["minPrice"],
    }
  );

const brandsQuerySchema = z
  .object({
    category: categoryStringSchema.optional(),
  })
  .strict();

const productIdParamsSchema = z.object({
  id: z.string().trim().min(1, "Product ID is required"),
});

const batchBodySchema = z
  .object({
    ids: z
      .array(z.string().trim().min(1, "Product ID cannot be empty"))
      .min(1, "At least one product ID is required")
      .max(100, "Maximum 100 product IDs per batch request"),
  })
  .strict();

// GET /api/products: lists filtered, searched, sorted, and paginated products
export function listProducts(
  req: Request,
  res: Response<ApiSuccess<ProductListData>>
): void {
  const filters = parseWithSchema(
    productListQuerySchema,
    req.query,
    "Invalid product filter parameters"
  );
  const data = productService.listProducts(filters);
  res.status(200).json({
    success: true,
    data,
  });
}

// GET /api/products/categories: returns categories present in the catalogue
export function listCategories(
  _req: Request,
  res: Response<ApiSuccess<CategoriesData>>
): void {
  const categories = productService.getCategories();
  res.status(200).json({
    success: true,
    data: { categories },
  });
}

// GET /api/products/brands: returns sorted brands, optionally scoped to a category
export function listBrands(
  req: Request,
  res: Response<ApiSuccess<BrandsData>>
): void {
  const query = parseWithSchema(
    brandsQuerySchema,
    req.query,
    "Invalid brand filter parameters"
  );
  const brands = productService.getBrands(query.category);
  res.status(200).json({
    success: true,
    data: { brands },
  });
}

// GET /api/products/:id: fetches a single product by ID or triggers a 404 AppError
export function getProduct(
  req: Request,
  res: Response<ApiSuccess<ProductDetailData>>
): void {
  const { id } = parseWithSchema(
    productIdParamsSchema,
    req.params,
    "Invalid product ID"
  );
  const product = productService.getProductById(id);
  res.status(200).json({
    success: true,
    data: { product },
  });
}

// POST /api/products/batch: resolves saved cart IDs (max 100) into live product records
export function getProductsBatch(
  req: Request,
  res: Response<ApiSuccess<ProductBatchData>>
): void {
  const { ids } = parseWithSchema(
    batchBodySchema,
    req.body,
    "Invalid batch product request"
  );
  const products = productService.getProductsByBatch(ids);
  res.status(200).json({
    success: true,
    data: { products },
  });
}
