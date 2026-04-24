declare namespace Express {
  export interface Request {
    user?: {
      id: string;
      email: string;
      role: "STUDENT" | "NGO_ADMIN" | "PLATFORM_ADMIN";
    };
  }
}

