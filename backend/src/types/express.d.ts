import type { User } from "@techavenue/shared";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}
