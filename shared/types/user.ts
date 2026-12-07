// Public user profile DTO returned by auth endpoints (never includes passwordHash).
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface AuthUserData {
  user: User;
}
