import type { NextFunction, Request, Response } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  suspended: boolean;
  apiKey: string;
  referralCode: string;
  createdAt: Date;
}

export async function loadUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const userId = req.session?.userId;
  if (!userId) {
    return next();
  }
  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (u && !u.suspended) {
    req.user = {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      suspended: u.suspended,
      apiKey: u.apiKey,
      referralCode: u.referralCode,
      createdAt: u.createdAt,
    };
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ message: "Belum login" });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ message: "Belum login" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ message: "Akses admin diperlukan" });
    return;
  }
  next();
}

export function generateApiKey(): string {
  return `onum_${randomBytes(24).toString("hex")}`;
}

export function generateReferralCode(): string {
  return randomBytes(4).toString("hex").toUpperCase();
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
