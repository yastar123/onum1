import { Router, type IRouter } from "express";
import {
  db,
  usersTable,
  walletsTable,
  topupsTable,
  ordersTable,
  transactionsTable,
  apiLogsTable,
  pricingRulesTable,
  notificationsTable,
} from "@workspace/db";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import {
  AdminUpdateUserBody,
  AdminAdjustBalanceBody,
  AdminListTopupsQueryParams,
  AdminRejectTopupBody,
  AdminUpdatePricingRulesBody,
  AdminListApiLogsQueryParams,
} from "@workspace/api-zod";
import { getProviderBalance } from "../lib/smsbower";
import { getPricingRules } from "../lib/pricing";

const router: IRouter = Router();

router.use(requireAdmin);

router.get("/admin/stats", async (_req, res) => {
  const [users] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(usersTable);
  const [topups] = await db
    .select({
      pendingCount: sql<number>`sum(case when status='PENDING' then 1 else 0 end)::int`,
      approvedTotal: sql<number>`coalesce(sum(case when status='APPROVED' then amount::numeric else 0 end), 0)::numeric`,
    })
    .from(topupsTable);
  const [orders] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`sum(case when status in ('WAITING','WAITING_RETRY') then 1 else 0 end)::int`,
      revenue: sql<number>`coalesce(sum(case when status in ('OTP_RECEIVED','FINISHED') then price::numeric else 0 end), 0)::numeric`,
      cost: sql<number>`coalesce(sum(case when status in ('OTP_RECEIVED','FINISHED') then cost_price::numeric else 0 end), 0)::numeric`,
    })
    .from(ordersTable);

  const revenue = Number(orders?.revenue ?? 0);
  const cost = Number(orders?.cost ?? 0);

  res.json({
    totalUsers: Number(users?.total ?? 0),
    totalTopupsApproved: Number(topups?.approvedTotal ?? 0),
    pendingTopups: Number(topups?.pendingCount ?? 0),
    totalOrders: Number(orders?.total ?? 0),
    activeOrders: Number(orders?.active ?? 0),
    totalRevenue: revenue,
    totalProfit: revenue - cost,
  });
});

router.get("/admin/transactions-chart", async (_req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const rows = await db
    .select({
      day: sql<string>`to_char(created_at, 'YYYY-MM-DD')`,
      revenue: sql<number>`coalesce(sum(case when status in ('OTP_RECEIVED','FINISHED') then price::numeric else 0 end), 0)::numeric`,
      cost: sql<number>`coalesce(sum(case when status in ('OTP_RECEIVED','FINISHED') then cost_price::numeric else 0 end), 0)::numeric`,
      orderCount: sql<number>`count(*)::int`,
    })
    .from(ordersTable)
    .where(gte(ordersTable.createdAt, since))
    .groupBy(sql`to_char(created_at, 'YYYY-MM-DD')`)
    .orderBy(sql`to_char(created_at, 'YYYY-MM-DD') asc`);
  res.json(
    rows.map((r) => ({
      date: r.day,
      revenue: Number(r.revenue),
      profit: Number(r.revenue) - Number(r.cost),
      orderCount: Number(r.orderCount),
    })),
  );
});

router.get("/admin/users", async (_req, res) => {
  const rows = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      role: usersTable.role,
      suspended: usersTable.suspended,
      createdAt: usersTable.createdAt,
      balance: walletsTable.balance,
    })
    .from(usersTable)
    .leftJoin(walletsTable, eq(walletsTable.userId, usersTable.id))
    .orderBy(desc(usersTable.createdAt))
    .limit(200);
  res.json(
    rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      suspended: r.suspended,
      balance: Number(r.balance ?? 0),
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

router.patch("/admin/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = AdminUpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Data tidak valid" });
    return;
  }
  const updates: Partial<typeof usersTable.$inferInsert> = { updatedAt: new Date() };
  if (parsed.data.role !== undefined) updates.role = parsed.data.role;
  if (parsed.data.suspended !== undefined) updates.suspended = parsed.data.suspended;
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning();
  if (!updated) {
    res.status(404).json({ message: "User tidak ditemukan" });
    return;
  }
  res.json({
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    suspended: updated.suspended,
    createdAt: updated.createdAt.toISOString(),
  });
});

router.post("/admin/users/:id/adjust-balance", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = AdminAdjustBalanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Data tidak valid" });
    return;
  }
  const { amount, reason } = parsed.data;
  const [w] = await db.select().from(walletsTable).where(eq(walletsTable.userId, id)).limit(1);
  if (!w) {
    res.status(404).json({ message: "Wallet tidak ditemukan" });
    return;
  }
  const newBalance = Number(w.balance) + Number(amount);
  if (newBalance < 0) {
    res.status(400).json({ message: "Saldo akhir tidak boleh negatif" });
    return;
  }
  await db
    .update(walletsTable)
    .set({ balance: String(newBalance), updatedAt: new Date() })
    .where(eq(walletsTable.userId, id));
  await db.insert(transactionsTable).values({
    userId: id,
    type: "ADJUSTMENT",
    amount: String(amount),
    balanceAfter: String(newBalance),
    description: reason ?? `Adjustment by admin (${req.user!.email})`,
  });
  await db.insert(notificationsTable).values({
    userId: id,
    title: "Saldo disesuaikan oleh admin",
    message: `${Number(amount) > 0 ? "+" : ""}Rp ${Math.abs(Number(amount)).toLocaleString(
      "id-ID",
    )}. ${reason ?? ""}`.trim(),
  });
  res.json({ ok: true, balance: newBalance });
});

router.get("/admin/topups", async (req, res) => {
  const parsed = AdminListTopupsQueryParams.safeParse(req.query);
  const status = parsed.success ? parsed.data.status : undefined;
  const where = status ? eq(topupsTable.status, status) : undefined;
  const rows = await db
    .select({
      id: topupsTable.id,
      userId: topupsTable.userId,
      userName: usersTable.name,
      userEmail: usersTable.email,
      amount: topupsTable.amount,
      method: topupsTable.method,
      status: topupsTable.status,
      proofUrl: topupsTable.proofUrl,
      note: topupsTable.note,
      rejectReason: topupsTable.rejectReason,
      createdAt: topupsTable.createdAt,
    })
    .from(topupsTable)
    .leftJoin(usersTable, eq(usersTable.id, topupsTable.userId))
    .where(where)
    .orderBy(desc(topupsTable.createdAt))
    .limit(200);
  res.json(
    rows.map((t) => ({
      id: t.id,
      userId: t.userId,
      userName: t.userName ?? "",
      userEmail: t.userEmail ?? "",
      amount: Number(t.amount),
      method: t.method,
      status: t.status,
      proofUrl: t.proofUrl,
      note: t.note,
      rejectReason: t.rejectReason,
      createdAt: t.createdAt.toISOString(),
    })),
  );
});

router.post("/admin/topups/:id/approve", async (req, res) => {
  const id = Number(req.params.id);
  const [t] = await db.select().from(topupsTable).where(eq(topupsTable.id, id)).limit(1);
  if (!t) {
    res.status(404).json({ message: "Topup tidak ditemukan" });
    return;
  }
  if (t.status !== "PENDING") {
    res.status(400).json({ message: `Status sudah ${t.status}` });
    return;
  }
  const [w] = await db.select().from(walletsTable).where(eq(walletsTable.userId, t.userId)).limit(1);
  const currentBalance = Number(w?.balance ?? 0);
  const newBalance = currentBalance + Number(t.amount);
  await db
    .update(walletsTable)
    .set({ balance: String(newBalance), updatedAt: new Date() })
    .where(eq(walletsTable.userId, t.userId));
  await db
    .update(topupsTable)
    .set({ status: "APPROVED", approvedById: req.user!.id, updatedAt: new Date() })
    .where(eq(topupsTable.id, id));
  await db.insert(transactionsTable).values({
    userId: t.userId,
    type: "TOPUP",
    amount: String(t.amount),
    balanceAfter: String(newBalance),
    description: `Topup ${t.method} disetujui`,
    referenceId: t.id,
  });
  await db.insert(notificationsTable).values({
    userId: t.userId,
    title: "Topup disetujui",
    message: `Topup Rp ${Number(t.amount).toLocaleString("id-ID")} berhasil masuk ke saldo Anda.`,
  });
  res.json({ ok: true });
});

router.post("/admin/topups/:id/reject", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = AdminRejectTopupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Alasan reject wajib diisi" });
    return;
  }
  const [t] = await db.select().from(topupsTable).where(eq(topupsTable.id, id)).limit(1);
  if (!t) {
    res.status(404).json({ message: "Topup tidak ditemukan" });
    return;
  }
  if (t.status !== "PENDING") {
    res.status(400).json({ message: `Status sudah ${t.status}` });
    return;
  }
  await db
    .update(topupsTable)
    .set({
      status: "REJECTED",
      rejectReason: parsed.data.reason,
      approvedById: req.user!.id,
      updatedAt: new Date(),
    })
    .where(eq(topupsTable.id, id));
  await db.insert(notificationsTable).values({
    userId: t.userId,
    title: "Topup ditolak",
    message: `Topup Rp ${Number(t.amount).toLocaleString("id-ID")} ditolak. Alasan: ${parsed.data.reason}`,
  });
  res.json({ ok: true });
});

router.get("/admin/pricing-rules", async (_req, res) => {
  const rules = await getPricingRules();
  res.json(rules);
});

router.put("/admin/pricing-rules", async (req, res) => {
  const parsed = AdminUpdatePricingRulesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Data tidak valid" });
    return;
  }
  const data = parsed.data;
  await db
    .insert(pricingRulesTable)
    .values({
      id: 1,
      globalMarginPercent: String(data.globalMarginPercent),
      serviceMargins: data.serviceMargins ?? [],
      countryMargins: data.countryMargins ?? [],
      rubToIdrRate: String(data.rubToIdrRate ?? 180),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: pricingRulesTable.id,
      set: {
        globalMarginPercent: String(data.globalMarginPercent),
        serviceMargins: data.serviceMargins ?? [],
        countryMargins: data.countryMargins ?? [],
        rubToIdrRate: String(data.rubToIdrRate ?? 180),
        updatedAt: new Date(),
      },
    });
  const updated = await getPricingRules();
  res.json(updated);
});

router.get("/admin/orders", async (_req, res) => {
  const rows = await db
    .select({
      id: ordersTable.id,
      userId: ordersTable.userId,
      userEmail: usersTable.email,
      phoneNumber: ordersTable.phoneNumber,
      serviceName: ordersTable.serviceName,
      countryName: ordersTable.countryName,
      price: ordersTable.price,
      costPrice: ordersTable.costPrice,
      status: ordersTable.status,
      otpCode: ordersTable.otpCode,
      createdAt: ordersTable.createdAt,
    })
    .from(ordersTable)
    .leftJoin(usersTable, eq(usersTable.id, ordersTable.userId))
    .orderBy(desc(ordersTable.createdAt))
    .limit(300);
  res.json(
    rows.map((o) => ({
      id: o.id,
      userId: o.userId,
      userEmail: o.userEmail ?? "",
      phoneNumber: o.phoneNumber,
      serviceName: o.serviceName,
      countryName: o.countryName,
      price: Number(o.price),
      costPrice: Number(o.costPrice),
      profit: Number(o.price) - Number(o.costPrice),
      status: o.status,
      otpCode: o.otpCode,
      createdAt: o.createdAt.toISOString(),
    })),
  );
});

router.get("/admin/api-logs", async (req, res) => {
  const parsed = AdminListApiLogsQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 100;
  const action = parsed.success ? parsed.data.action : undefined;
  const where = action ? eq(apiLogsTable.action, action) : undefined;
  const rows = await db
    .select()
    .from(apiLogsTable)
    .where(where)
    .orderBy(desc(apiLogsTable.createdAt))
    .limit(limit);
  res.json(
    rows.map((r) => ({
      id: r.id,
      action: r.action,
      request: r.request,
      response: r.response,
      statusCode: r.statusCode,
      success: r.success,
      durationMs: r.durationMs,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

router.get("/admin/profit", async (_req, res) => {
  const since30 = new Date();
  since30.setDate(since30.getDate() - 30);
  const since7 = new Date();
  since7.setDate(since7.getDate() - 7);
  const sinceToday = new Date();
  sinceToday.setHours(0, 0, 0, 0);

  async function profitSince(d: Date | null): Promise<{ revenue: number; profit: number }> {
    const where = d
      ? and(
          gte(ordersTable.createdAt, d),
          sql`${ordersTable.status} in ('OTP_RECEIVED','FINISHED')`,
        )
      : sql`${ordersTable.status} in ('OTP_RECEIVED','FINISHED')`;
    const [r] = await db
      .select({
        revenue: sql<number>`coalesce(sum(price::numeric), 0)::numeric`,
        cost: sql<number>`coalesce(sum(cost_price::numeric), 0)::numeric`,
      })
      .from(ordersTable)
      .where(where);
    return { revenue: Number(r?.revenue ?? 0), profit: Number(r?.revenue ?? 0) - Number(r?.cost ?? 0) };
  }

  const [today, last7, last30, allTime] = await Promise.all([
    profitSince(sinceToday),
    profitSince(since7),
    profitSince(since30),
    profitSince(null),
  ]);

  const topServices = await db
    .select({
      service: ordersTable.serviceName,
      orderCount: sql<number>`count(*)::int`,
      revenue: sql<number>`coalesce(sum(price::numeric), 0)::numeric`,
      cost: sql<number>`coalesce(sum(cost_price::numeric), 0)::numeric`,
    })
    .from(ordersTable)
    .where(sql`${ordersTable.status} in ('OTP_RECEIVED','FINISHED')`)
    .groupBy(ordersTable.serviceName)
    .orderBy(sql`coalesce(sum(price::numeric), 0) desc`)
    .limit(10);

  res.json({
    today,
    last7Days: last7,
    last30Days: last30,
    allTime,
    topServices: topServices.map((s) => ({
      service: s.service,
      orderCount: Number(s.orderCount),
      revenue: Number(s.revenue),
      profit: Number(s.revenue) - Number(s.cost),
    })),
  });
});

router.get("/admin/provider-balance", async (_req, res) => {
  try {
    const balance = await getProviderBalance();
    res.json({ balance, currency: "RUB" });
  } catch (err) {
    res.status(502).json({
      message: `Gagal mengambil balance: ${err instanceof Error ? err.message : "unknown"}`,
    });
  }
});

export default router;
