import { Router, type IRouter } from "express";
import { SERVICES, COUNTRIES } from "../lib/static-data";
import { GetPricesQueryParams } from "@workspace/api-zod";
import { getPrices } from "../lib/smsbower";
import { getPricingRules, quotePrice } from "../lib/pricing";

const router: IRouter = Router();

router.get("/services", (_req, res) => {
  res.json(
    SERVICES.map((s) => ({
      code: s.code,
      name: s.name,
      category: s.category,
      popular: s.popular ?? false,
      startingPriceIdr: s.startingPriceIdr ?? 5000,
    })),
  );
});

router.get("/services/popular", (_req, res) => {
  res.json(
    SERVICES.filter((s) => s.popular).map((s) => ({
      code: s.code,
      name: s.name,
      category: s.category,
      startingPriceIdr: s.startingPriceIdr ?? 5000,
    })),
  );
});

router.get("/countries", (_req, res) => {
  res.json(COUNTRIES);
});

router.get("/prices", async (req, res) => {
  const parsed = GetPricesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ message: "Parameter tidak valid" });
    return;
  }
  const { service, country } = parsed.data;
  try {
    const map = await getPrices({ service, country });
    const rules = await getPricingRules();
    const items: Array<{
      service: string;
      serviceName: string;
      country: string;
      countryName: string;
      priceIdr: number;
      stock: number;
    }> = [];
    for (const [ctryCode, byService] of Object.entries(map)) {
      const ctry = COUNTRIES.find((c) => c.code === ctryCode);
      for (const [svcCode, info] of Object.entries(byService)) {
        const svc = SERVICES.find((s) => s.code === svcCode);
        const quote = quotePrice(info.cost, rules, svcCode, ctryCode);
        items.push({
          service: svcCode,
          serviceName: svc?.name ?? svcCode,
          country: ctryCode,
          countryName: ctry?.name ?? ctryCode,
          priceIdr: quote.finalIdr,
          stock: info.count,
        });
      }
    }
    res.json({ items });
  } catch (err) {
    res.status(502).json({
      message: `Gagal mengambil harga: ${err instanceof Error ? err.message : "unknown"}`,
    });
  }
});

export default router;
