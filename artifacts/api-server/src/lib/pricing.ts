import { db, pricingRulesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export interface PricingRulesShape {
  globalMarginPercent: number;
  serviceMargins: Array<{ service: string; marginPercent: number }>;
  countryMargins: Array<{ country: string; marginPercent: number }>;
  rubToIdrRate: number;
}

export async function getPricingRules(): Promise<PricingRulesShape> {
  const [row] = await db.select().from(pricingRulesTable).where(eq(pricingRulesTable.id, 1)).limit(1);
  if (!row) {
    await db.insert(pricingRulesTable).values({ id: 1 }).onConflictDoNothing();
    return {
      globalMarginPercent: 100,
      serviceMargins: [],
      countryMargins: [],
      rubToIdrRate: 180,
    };
  }
  return {
    globalMarginPercent: Number(row.globalMarginPercent),
    serviceMargins: row.serviceMargins,
    countryMargins: row.countryMargins,
    rubToIdrRate: Number(row.rubToIdrRate),
  };
}

export interface PriceQuote {
  costRub: number;
  costIdr: number;
  marginPercent: number;
  finalIdr: number;
}

export function quotePrice(
  costRub: number,
  rules: PricingRulesShape,
  service: string,
  country: string,
): PriceQuote {
  const costIdr = costRub * rules.rubToIdrRate;
  const svcMargin = rules.serviceMargins.find((s) => s.service === service)?.marginPercent;
  const ctryMargin = rules.countryMargins.find((c) => c.country === country)?.marginPercent;
  const marginPercent = svcMargin ?? ctryMargin ?? rules.globalMarginPercent;
  const final = Math.ceil((costIdr * (100 + marginPercent)) / 100 / 500) * 500;
  return {
    costRub,
    costIdr,
    marginPercent,
    finalIdr: final,
  };
}
