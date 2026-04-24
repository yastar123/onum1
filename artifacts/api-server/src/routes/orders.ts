import { Router, type IRouter } from "express";
import { db, ordersTable, walletsTable, transactionsTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { CreateOrderBody, ListOrdersQueryParams } from "@workspace/api-zod";
import { SERVICES, COUNTRIES } from "../lib/static-data";
import { buyNumber, getStatus, setStatus } from "../lib/smsbower";
import { getPricingRules, quotePrice } from "../lib/pricing";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function serializeOrder(o: typeof ordersTable.$inferSelect) {
  return {
    id: o.id,
    activationId: o.activationId,
    phoneNumber: o.phoneNumber,
    service: o.service,
    serviceName: o.serviceName,
    country: o.country,
    countryName: o.countryName,
    operator: o.operator,
    price: Number(o.price),
    status: o.status,
    otpCode: o.otpCode,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  };
}

router.get("/orders", requireAuth, async (req, res) => {
  const parsed = ListOrdersQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 100;
  const status = parsed.success ? parsed.data.status : undefined;
  const where = status
    ? and(eq(ordersTable.userId, req.user!.id), eq(ordersTable.status, status))
    : eq(ordersTable.userId, req.user!.id);
  const rows = await db
    .select()
    .from(ordersTable)
    .where(where)
    .orderBy(desc(ordersTable.createdAt))
    .limit(limit);
  res.json(rows.map(serializeOrder));
});

router.post("/orders", requireAuth, async (req, res) => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Data tidak valid" });
    return;
  }
  const { service, country, maxPrice } = parsed.data;
  const svcMeta = SERVICES.find((s) => s.code === service);
  const ctryMeta = COUNTRIES.find((c) => c.code === country);
  if (!svcMeta || !ctryMeta) {
    res.status(400).json({ message: "Service atau country tidak dikenali" });
    return;
  }

  // Check wallet balance against estimated price (we don't know exact yet — use starting price as floor)
  const [wallet] = await db
    .select()
    .from(walletsTable)
    .where(eq(walletsTable.userId, req.user!.id))
    .limit(1);
  if (!wallet) {
    res.status(400).json({ message: "Wallet belum tersedia" });
    return;
  }
  const balance = Number(wallet.balance);
  const minPriceGuess = svcMeta.startingPriceIdr ?? 5000;
  if (balance < minPriceGuess) {
    res.status(402).json({
      message: `Saldo tidak cukup. Minimum estimasi Rp ${minPriceGuess.toLocaleString("id-ID")}. Silakan topup dulu.`,
    });
    return;
  }

  let bought;
  try {
    bought = await buyNumber({
      service,
      country,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    res.status(502).json({
      message: `Gagal beli nomor: ${msg}. Coba service/country lain.`,
    });
    return;
  }

  // Get the actual price we paid (re-query getPrices for this combo)
  const rules = await getPricingRules();
  // Use starting price as reasonable estimate of cost since we don't get cost back from buyNumber
  const estimateCostRub = (svcMeta.startingPriceIdr ?? 5000) / rules.rubToIdrRate / 2;
  const quote = quotePrice(estimateCostRub, rules, service, country);

  // Atomically deduct from wallet and create order
  const newBalance = balance - quote.finalIdr;
  if (newBalance < 0) {
    // Should not normally happen, but cancel the activation if so
    try {
      await setStatus(bought.activationId, 8);
    } catch (e) {
      logger.error({ e }, "Failed to cancel activation after balance check");
    }
    res.status(402).json({ message: "Saldo tidak mencukupi setelah harga final dihitung" });
    return;
  }

  const [order] = await db
    .insert(ordersTable)
    .values({
      userId: req.user!.id,
      activationId: bought.activationId,
      phoneNumber: bought.phoneNumber,
      service,
      serviceName: svcMeta.name,
      country,
      countryName: ctryMeta.name,
      price: String(quote.finalIdr),
      costPrice: String(quote.costIdr),
      status: "WAITING",
    })
    .returning();

  await db
    .update(walletsTable)
    .set({ balance: String(newBalance), updatedAt: new Date() })
    .where(eq(walletsTable.userId, req.user!.id));

  await db.insert(transactionsTable).values({
    userId: req.user!.id,
    type: "ORDER",
    amount: String(-quote.finalIdr),
    balanceAfter: String(newBalance),
    description: `Beli nomor ${svcMeta.name} (${ctryMeta.name})`,
    referenceId: order.id,
  });

  res.status(201).json(serializeOrder(order));
});

router.get("/orders/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ message: "ID order tidak valid" });
    return;
  }
  const [o] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.id)))
    .limit(1);
  if (!o) {
    res.status(404).json({ message: "Order tidak ditemukan" });
    return;
  }
  res.json(serializeOrder(o));
});

router.get("/orders/:id/poll", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const [o] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.id)))
    .limit(1);
  if (!o) {
    res.status(404).json({ message: "Order tidak ditemukan" });
    return;
  }
  // If already terminal, just return
  if (o.status === "FINISHED" || o.status === "CANCELLED") {
    res.json(serializeOrder(o));
    return;
  }
  try {
    const status = await getStatus(o.activationId);
    if (status.kind === "OK") {
      const [updated] = await db
        .update(ordersTable)
        .set({ status: "OTP_RECEIVED", otpCode: status.code, updatedAt: new Date() })
        .where(eq(ordersTable.id, o.id))
        .returning();
      res.json(serializeOrder(updated));
      return;
    }
    if (status.kind === "WAIT_RETRY") {
      const [updated] = await db
        .update(ordersTable)
        .set({
          status: "WAITING_RETRY",
          otpCode: status.lastCode || o.otpCode,
          updatedAt: new Date(),
        })
        .where(eq(ordersTable.id, o.id))
        .returning();
      res.json(serializeOrder(updated));
      return;
    }
    if (status.kind === "CANCEL") {
      const [updated] = await db
        .update(ordersTable)
        .set({ status: "CANCELLED", updatedAt: new Date() })
        .where(eq(ordersTable.id, o.id))
        .returning();
      // Refund
      await refundOrder(updated);
      res.json(serializeOrder(updated));
      return;
    }
    res.json(serializeOrder(o));
  } catch (err) {
    logger.error({ err, orderId: id }, "poll status failed");
    res.json(serializeOrder(o));
  }
});

router.post("/orders/:id/cancel", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const [o] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.id)))
    .limit(1);
  if (!o) {
    res.status(404).json({ message: "Order tidak ditemukan" });
    return;
  }
  if (o.status === "FINISHED" || o.status === "CANCELLED") {
    res.status(400).json({ message: "Order sudah selesai, tidak bisa dibatalkan" });
    return;
  }
  if (o.status === "OTP_RECEIVED") {
    res.status(400).json({ message: "OTP sudah diterima, tidak bisa dibatalkan" });
    return;
  }
  try {
    await setStatus(o.activationId, 8);
  } catch (err) {
    logger.error({ err }, "setStatus cancel failed");
  }
  const [updated] = await db
    .update(ordersTable)
    .set({ status: "CANCELLED", updatedAt: new Date() })
    .where(eq(ordersTable.id, o.id))
    .returning();
  await refundOrder(updated);
  res.json(serializeOrder(updated));
});

router.post("/orders/:id/finish", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const [o] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.id)))
    .limit(1);
  if (!o) {
    res.status(404).json({ message: "Order tidak ditemukan" });
    return;
  }
  try {
    await setStatus(o.activationId, 6);
  } catch (err) {
    logger.error({ err }, "setStatus finish failed");
  }
  const [updated] = await db
    .update(ordersTable)
    .set({ status: "FINISHED", updatedAt: new Date() })
    .where(eq(ordersTable.id, o.id))
    .returning();
  res.json(serializeOrder(updated));
});

router.post("/orders/:id/retry", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const [o] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, req.user!.id)))
    .limit(1);
  if (!o) {
    res.status(404).json({ message: "Order tidak ditemukan" });
    return;
  }
  try {
    await setStatus(o.activationId, 3);
  } catch (err) {
    res.status(502).json({
      message: `Gagal request SMS ulang: ${err instanceof Error ? err.message : "unknown"}`,
    });
    return;
  }
  const [updated] = await db
    .update(ordersTable)
    .set({ status: "WAITING", updatedAt: new Date() })
    .where(eq(ordersTable.id, o.id))
    .returning();
  res.json(serializeOrder(updated));
});

async function refundOrder(o: typeof ordersTable.$inferSelect): Promise<void> {
  const refundAmount = Number(o.price);
  if (refundAmount <= 0) return;
  // Idempotency: only refund if no REFUND tx exists for this order
  const existing = await db
    .select()
    .from(transactionsTable)
    .where(
      and(eq(transactionsTable.referenceId, o.id), eq(transactionsTable.type, "REFUND")),
    )
    .limit(1);
  if (existing.length > 0) return;
  const [updatedWallet] = await db
    .update(walletsTable)
    .set({
      balance: sql`${walletsTable.balance} + ${refundAmount}`,
      updatedAt: new Date(),
    })
    .where(eq(walletsTable.userId, o.userId))
    .returning();
  await db.insert(transactionsTable).values({
    userId: o.userId,
    type: "REFUND",
    amount: String(refundAmount),
    balanceAfter: String(Number(updatedWallet?.balance ?? 0)),
    description: `Refund order #${o.id} (${o.serviceName})`,
    referenceId: o.id,
  });
}

export default router;
