// Protected geolocation endpoint gating Nominatim proxy access to signed-in users.
import { Router } from "express";
import * as locationController from "../controllers/locationController.js";
import { authenticate } from "../middleware/authenticate.js";

const locationRouter = Router();

locationRouter.use(authenticate);
locationRouter.get("/reverse", locationController.reverseGeocode);

export { locationRouter };
