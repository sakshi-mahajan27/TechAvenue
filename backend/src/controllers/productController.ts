// Product HTTP controllers exposing catalogue listing and single-product lookup.
import type { Request, Response } from "express";
import { z } from "zod";
import type {
  ApiSuccess,
  ProductDetailData,
  ProductListData,
} from "@techavenue/shared";
import { parseWithSchema } from "../middleware/validate.js";
import * as productService from "../services/productService.js";

const productIdParamsSchema = z.object({
  id: z.string().trim().min(1, "Product ID is required"),
});

// GET /api/products: returns the complete JSON product catalogue for client-side browsing
export function listProducts(
  _req: Request,
  res: Response<ApiSuccess<ProductListData>>
): void {
  const products = productService.listProducts();
  res.status(200).json({
    success: true,
    data: { products },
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
