import { Router, type IRouter } from "express";
import { db, ordersTable, topupsTable, walletsTable } from "@workspace/db";
import { and, eq, desc, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res) => {
  const userId = req.user!.id;
  const [wallet] = await db
    .select()
    .from(walletsTable)
    .where(eq(walletsTable.userId, userId))
    .limit(1);

  const [counts] = await db
    .select({
      totalOrders: sql<number>`count(*)::int`,
      successOrders: sql<number>`sum(case when status in ('OTP_RECEIVED','FINISHED') then 1 else 0 end)::int`,
      pendingOrders: sql<number>`sum(case when status in ('WAITING','WAITING_RETRY') then 1 else 0 end)::int`,
      totalSpent: sql<number>`coalesce(sum(case when status in ('OTP_RECEIVED','FINISHED') then price::numeric else 0 end), 0)::numeric`,
    })
    .from(ordersTable)
    .where(eq(ordersTable.userId, userId));

  const [topupsAgg] = await db
    .select({
      totalTopups: sql<number>`coalesce(sum(case when status='APPROVED' then amount::numeric else 0 end), 0)::numeric`,
      pendingTopups: sql<number>`sum(case when status='PENDING' then 1 else 0 end)::int`,
    })
    .from(topupsTable)
    .where(eq(topupsTable.userId, userId));

  res.json({
    balance: wallet ? Number(wallet.balance) : 0,
    currency: wallet?.currency ?? "IDR",
    totalOrders: Number(counts?.totalOrders ?? 0),
    successOrders: Number(counts?.successOrders ?? 0),
    pendingOrders: Number(counts?.pendingOrders ?? 0),
    totalSpent: Number(counts?.totalSpent ?? 0),
    totalTopups: Number(topupsAgg?.totalTopups ?? 0),
    pendingTopups: Number(topupsAgg?.pendingTopups ?? 0),
  });
});

router.get("/dashboard/recent-orders", requireAuth, async (req, res) => {
  const rows = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, req.user!.id))
    .orderBy(desc(ordersTable.createdAt))
    .limit(10);
  res.json(
    rows.map((o) => ({
      id: o.id,
      phoneNumber: o.phoneNumber,
      serviceName: o.serviceName,
      countryName: o.countryName,
      price: Number(o.price),
      status: o.status,
      otpCode: o.otpCode,
      createdAt: o.createdAt.toISOString(),
    })),
  );
});

export default router;
