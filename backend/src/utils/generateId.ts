import { randomUUID } from "node:crypto";

// Generates a collision-resistant UUID v4 identifier for persisted entities.
export function generateId(): string {
  return randomUUID();
}
