import { Router, type IRouter } from "express";
import { db, walletsTable, transactionsTable, notificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { ListTransactionsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/wallet", requireAuth, async (req, res) => {
  const [w] = await db
    .select()
    .from(walletsTable)
    .where(eq(walletsTable.userId, req.user!.id))
    .limit(1);
  res.json({
    balance: w ? Number(w.balance) : 0,
    currency: w?.currency ?? "IDR",
  });
});

router.get("/transactions", requireAuth, async (req, res) => {
  const parsed = ListTransactionsQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 50;
  const rows = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, req.user!.id))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit);
  res.json(
    rows.map((t) => ({
      id: t.id,
      type: t.type,
      amount: Number(t.amount),
      balanceAfter: Number(t.balanceAfter),
      description: t.description,
      referenceId: t.referenceId,
      createdAt: t.createdAt.toISOString(),
    })),
  );
});

router.get("/notifications", requireAuth, async (req, res) => {
  const rows = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, req.user!.id))
    .orderBy(desc(notificationsTable.createdAt))
    .limit(20);
  res.json(
    rows.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      read: n.read,
      createdAt: n.createdAt.toISOString(),
    })),
  );
});

export default router;
