import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"),
  suspended: boolean("suspended").notNull().default(false),
  apiKey: text("api_key").notNull().unique(),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: integer("referred_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const walletsTable = pgTable("wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  balance: numeric("balance", { precision: 18, scale: 2 }).notNull().default("0"),
  currency: text("currency").notNull().default("IDR"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const transactionsTable = pgTable(
  "transactions",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    type: text("type").notNull(), // TOPUP | ORDER | REFUND | ADJUSTMENT | REFERRAL
    amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
    balanceAfter: numeric("balance_after", { precision: 18, scale: 2 }).notNull(),
    description: text("description").notNull().default(""),
    referenceId: integer("reference_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("tx_user_idx").on(t.userId)],
);

export const topupsTable = pgTable(
  "topups",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    amount: numeric("amount", { precision: 18, scale: 2 }).notNull(),
    method: text("method").notNull(), // QRIS | BANK | CRYPTO
    status: text("status").notNull().default("PENDING"), // PENDING | APPROVED | REJECTED
    proofUrl: text("proof_url"),
    note: text("note"),
    rejectReason: text("reject_reason"),
    approvedById: integer("approved_by_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("topup_user_idx").on(t.userId), index("topup_status_idx").on(t.status)],
);

export const ordersTable = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    activationId: text("activation_id").notNull(),
    phoneNumber: text("phone_number").notNull(),
    service: text("service").notNull(),
    serviceName: text("service_name").notNull(),
    country: text("country").notNull(),
    countryName: text("country_name").notNull(),
    operator: text("operator"),
    price: numeric("price", { precision: 18, scale: 2 }).notNull(), // user-paid in IDR
    costPrice: numeric("cost_price", { precision: 18, scale: 6 }).notNull(), // provider USD/RUB equivalent
    status: text("status").notNull().default("WAITING"), // WAITING | WAITING_RETRY | OTP_RECEIVED | FINISHED | CANCELLED
    otpCode: text("otp_code"),
    rawProviderResponse: text("raw_provider_response"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("order_user_idx").on(t.userId),
    index("order_status_idx").on(t.status),
    index("order_activation_idx").on(t.activationId),
  ],
);

export const pricingRulesTable = pgTable("pricing_rules", {
  id: serial("id").primaryKey(),
  // single row keyed by id=1
  globalMarginPercent: numeric("global_margin_percent", { precision: 8, scale: 2 })
    .notNull()
    .default("100"),
  serviceMargins: jsonb("service_margins").notNull().default([]).$type<
    Array<{ service: string; marginPercent: number }>
  >(),
  countryMargins: jsonb("country_margins").notNull().default([]).$type<
    Array<{ country: string; marginPercent: number }>
  >(),
  rubToIdrRate: numeric("rub_to_idr_rate", { precision: 18, scale: 4 })
    .notNull()
    .default("180"), // approx 1 RUB ~ 180 IDR
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const apiLogsTable = pgTable(
  "api_logs",
  {
    id: serial("id").primaryKey(),
    action: text("action").notNull(),
    request: text("request").notNull(),
    response: text("response").notNull(),
    statusCode: integer("status_code"),
    success: boolean("success").notNull().default(true),
    durationMs: integer("duration_ms").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("apilog_action_idx").on(t.action), index("apilog_created_idx").on(t.createdAt)],
);

export const adminLogsTable = pgTable("admin_logs", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull(),
  action: text("action").notNull(),
  details: text("details"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notificationsTable = pgTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    title: text("title").notNull(),
    message: text("message").notNull(),
    read: boolean("read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("notif_user_idx").on(t.userId)],
);

export const sessionsTable = pgTable("sessions", {
  sid: text("sid").primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire", { withTimezone: false }).notNull(),
});
