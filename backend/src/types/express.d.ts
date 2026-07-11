declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: "ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER";
        name: string;
      };
    }
  }
}

export {};
