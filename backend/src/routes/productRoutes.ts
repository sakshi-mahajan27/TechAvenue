import { Router } from "express";
import * as productController from "../controllers/productController.js";

const productRouter = Router();

// Register static routes before dynamic /:id route
productRouter.get("/", productController.listProducts);
productRouter.get("/categories", productController.listCategories);
productRouter.get("/brands", productController.listBrands);
productRouter.post("/batch", productController.getProductsBatch);
productRouter.get("/:id", productController.getProduct);

export { productRouter };
