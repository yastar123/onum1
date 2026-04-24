import { Router, type IRouter } from "express";
import {
  RegisterBody,
  LoginBody,
  ForgotPasswordBody,
  UpdateProfileBody,
  ChangePasswordBody,
} from "@workspace/api-zod";
import { db, usersTable, walletsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  generateApiKey,
  generateReferralCode,
  hashPassword,
  requireAuth,
  verifyPassword,
} from "../lib/auth";

const router: IRouter = Router();

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Data tidak valid" });
    return;
  }
  const email = parsed.data.email.toLowerCase().trim();
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ message: "Email sudah terdaftar" });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.password);
  const [created] = await db
    .insert(usersTable)
    .values({
      name: parsed.data.name.trim(),
      email,
      passwordHash,
      apiKey: generateApiKey(),
      referralCode: generateReferralCode(),
      role: "user",
    })
    .returning();
  await db.insert(walletsTable).values({ userId: created.id, balance: "0" });
  req.session.userId = created.id;
  res.status(201).json({
    user: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      apiKey: created.apiKey,
      referralCode: created.referralCode,
      createdAt: created.createdAt.toISOString(),
    },
  });
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Email dan password wajib diisi" });
    return;
  }
  const email = parsed.data.email.toLowerCase().trim();
  const [u] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!u) {
    res.status(401).json({ message: "Email atau password salah" });
    return;
  }
  if (u.suspended) {
    res.status(403).json({ message: "Akun Anda dinonaktifkan. Hubungi support." });
    return;
  }
  const ok = await verifyPassword(parsed.data.password, u.passwordHash);
  if (!ok) {
    res.status(401).json({ message: "Email atau password salah" });
    return;
  }
  req.session.userId = u.id;
  res.json({
    user: {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      apiKey: u.apiKey,
      referralCode: u.referralCode,
      createdAt: u.createdAt.toISOString(),
    },
  });
});

router.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("onum.sid");
    res.json({ ok: true });
  });
});

router.get("/auth/me", requireAuth, (req, res) => {
  const u = req.user!;
  res.json({
    user: {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      apiKey: u.apiKey,
      referralCode: u.referralCode,
      createdAt: u.createdAt.toISOString(),
    },
  });
});

router.post("/auth/forgot-password", async (req, res) => {
  const parsed = ForgotPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Email tidak valid" });
    return;
  }
  // Always respond with success to prevent enumeration; in real product this triggers an email.
  res.json({
    ok: true,
    message:
      "Jika email terdaftar, instruksi reset password akan dikirim. Silakan hubungi support@onum.id jika tidak menerima email.",
  });
});

router.patch("/me", requireAuth, async (req, res) => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Nama tidak valid" });
    return;
  }
  const name = parsed.data.name?.trim();
  if (!name) {
    res.status(400).json({ message: "Nama wajib diisi" });
    return;
  }
  const [updated] = await db
    .update(usersTable)
    .set({ name, updatedAt: new Date() })
    .where(eq(usersTable.id, req.user!.id))
    .returning();
  res.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      apiKey: updated.apiKey,
      referralCode: updated.referralCode,
      createdAt: updated.createdAt.toISOString(),
    },
  });
});

router.post("/me/change-password", requireAuth, async (req, res) => {
  const parsed = ChangePasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Data tidak valid" });
    return;
  }
  const [u] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  if (!u) {
    res.status(404).json({ message: "User tidak ditemukan" });
    return;
  }
  const ok = await verifyPassword(parsed.data.oldPassword, u.passwordHash);
  if (!ok) {
    res.status(400).json({ message: "Password lama salah" });
    return;
  }
  const newHash = await hashPassword(parsed.data.newPassword);
  await db
    .update(usersTable)
    .set({ passwordHash: newHash, updatedAt: new Date() })
    .where(eq(usersTable.id, req.user!.id));
  res.json({ ok: true });
});

export default router;
