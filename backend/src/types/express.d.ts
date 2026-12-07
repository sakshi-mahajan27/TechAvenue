// TypeScript module augmentation attaching the authenticated User object to Express requests.
import type { User } from "@techavenue/shared";

declare global {
  namespace Express {
    interface Request {
      // Populated by requireAuth middleware after JWT verification
      user?: User;
    }
  }
}
