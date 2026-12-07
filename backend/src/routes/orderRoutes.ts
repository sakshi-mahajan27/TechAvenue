// Protected order endpoints; every route requires a verified JWT session cookie.
import { Router } from "express";
import * as orderController from "../controllers/orderController.js";
import { authenticate } from "../middleware/authenticate.js";

const orderRouter = Router();

orderRouter.use(authenticate);
orderRouter.post("/", orderController.createOrder);
orderRouter.get("/", orderController.listOrders);
orderRouter.get("/:id", orderController.getOrderById);

export { orderRouter };
