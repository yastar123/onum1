import "express-session";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        name: string;
        email: string;
        role: string;
        suspended: boolean;
        apiKey: string;
        referralCode: string;
        createdAt: Date;
      };
    }
  }
}

declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}
