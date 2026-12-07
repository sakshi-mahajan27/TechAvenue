import type { Request, Response } from "express";
import { z } from "zod";
import type { ApiSuccess, ReverseGeocodeData } from "@techavenue/shared";
import { parseWithSchema } from "../middleware/validate.js";
import * as locationService from "../services/locationService.js";
import { AppError } from "../utils/AppError.js";

const coordinateSchema = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .transform((value, ctx): number => {
      const parsed = Number(value);
      if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
        ctx.addIssue({
          code: "custom",
          message: `${label} must be a valid number between ${min} and ${max}`,
        });
        return z.NEVER;
      }
      return parsed;
    });

// Strict coordinate range validation (-90..90 lat, -180..180 lon) before proxying geocoding
const reverseQuerySchema = z
  .object({
    lat: coordinateSchema("Latitude", -90, 90),
    lon: coordinateSchema("Longitude", -180, 180),
  })
  .strict();

export async function reverseGeocode(
  req: Request,
  res: Response<ApiSuccess<ReverseGeocodeData>>
): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const { lat, lon } = parseWithSchema(
    reverseQuerySchema,
    req.query,
    "Invalid location coordinates"
  );

  const data = await locationService.reverseGeocodeCoordinates(
    req.user.id,
    lat,
    lon
  );

  res.status(200).json({
    success: true,
    data,
  });
}
