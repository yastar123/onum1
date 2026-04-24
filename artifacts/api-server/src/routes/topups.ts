import { Router, type IRouter } from "express";
import { db, topupsTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { CreateTopupBody } from "@workspace/api-zod";
import { TOPUP_METHODS } from "../lib/static-data";

const router: IRouter = Router();

router.get("/topup-methods", (_req, res) => {
  res.json(TOPUP_METHODS);
});

router.get("/topups", requireAuth, async (req, res) => {
  const rows = await db
    .select()
    .from(topupsTable)
    .where(eq(topupsTable.userId, req.user!.id))
    .orderBy(desc(topupsTable.createdAt))
    .limit(50);
  res.json(
    rows.map((t) => ({
      id: t.id,
      amount: Number(t.amount),
      method: t.method,
      status: t.status,
      proofUrl: t.proofUrl,
      note: t.note,
      rejectReason: t.rejectReason,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    })),
  );
});

router.post("/topups", requireAuth, async (req, res) => {
  const parsed = CreateTopupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Data tidak valid" });
    return;
  }
  if (parsed.data.amount < 10000) {
    res.status(400).json({ message: "Minimal topup Rp 10.000" });
    return;
  }
  // Reject if user already has a pending topup
  const existing = await db
    .select()
    .from(topupsTable)
    .where(and(eq(topupsTable.userId, req.user!.id), eq(topupsTable.status, "PENDING")))
    .limit(1);
  if (existing.length > 0) {
    res.status(409).json({
      message: "Anda masih memiliki topup pending. Tunggu verifikasi atau batalkan dulu.",
    });
    return;
  }
  const [created] = await db
    .insert(topupsTable)
    .values({
      userId: req.user!.id,
      amount: String(parsed.data.amount),
      method: parsed.data.method,
      proofUrl: parsed.data.proofUrl ?? null,
      note: parsed.data.note ?? null,
    })
    .returning();
  res.status(201).json({
    id: created.id,
    amount: Number(created.amount),
    method: created.method,
    status: created.status,
    proofUrl: created.proofUrl,
    note: created.note,
    rejectReason: created.rejectReason,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  });
});

export default router;
