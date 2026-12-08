import { Router } from "express";
import * as productController from "../controllers/productController.js";

const productRouter = Router();

productRouter.get("/", productController.listProducts);
productRouter.get("/:id", productController.getProduct);

export { productRouter };
