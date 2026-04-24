import axios from "axios";
import { db, apiLogsTable } from "@workspace/db";
import { logger } from "./logger";

const BASE_URL = "https://smsbower.page/stubs/handler_api.php";

function getApiKey(): string {
  const key = process.env["SMSBOWER_API_KEY"];
  if (!key) {
    throw new Error("SMSBOWER_API_KEY is not configured");
  }
  return key;
}

async function logCall(
  action: string,
  request: Record<string, unknown>,
  response: string,
  statusCode: number,
  success: boolean,
  durationMs: number,
): Promise<void> {
  try {
    await db.insert(apiLogsTable).values({
      action,
      request: JSON.stringify(request),
      response: response.length > 4000 ? `${response.slice(0, 4000)}…` : response,
      statusCode,
      success,
      durationMs,
    });
  } catch (err) {
    logger.error({ err }, "Failed to write api log");
  }
}

async function call(
  action: string,
  params: Record<string, string | number | undefined> = {},
): Promise<string> {
  const start = Date.now();
  const query: Record<string, string> = {
    api_key: getApiKey(),
    action,
  };
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      query[k] = String(v);
    }
  }
  let body = "";
  let status = 0;
  let success = false;
  try {
    const res = await axios.get(BASE_URL, {
      params: query,
      timeout: 30000,
      validateStatus: () => true,
      transformResponse: (data) => data,
    });
    status = res.status;
    body = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
    success = res.status >= 200 && res.status < 300 && !body.startsWith("BAD_") && !body.startsWith("ERROR_") && !body.startsWith("NO_") && !body.startsWith("EARLY_");
    return body;
  } catch (err) {
    body = `EXCEPTION: ${err instanceof Error ? err.message : String(err)}`;
    success = false;
    throw err;
  } finally {
    const safeRequest = { ...query, api_key: "***" };
    await logCall(action, safeRequest, body, status, success, Date.now() - start);
  }
}

export interface SmsbowerError extends Error {
  code: string;
}

function makeError(code: string): SmsbowerError {
  const e = new Error(`SMSBower error: ${code}`) as SmsbowerError;
  e.code = code;
  return e;
}

export async function getProviderBalance(): Promise<number> {
  const res = await call("getBalance");
  if (!res.startsWith("ACCESS_BALANCE")) {
    throw makeError(res);
  }
  const balance = Number(res.split(":")[1] ?? "0");
  return Number.isFinite(balance) ? balance : 0;
}

export interface BoughtNumber {
  activationId: string;
  phoneNumber: string;
}

export async function buyNumber(opts: {
  service: string;
  country: string;
  maxPrice?: number;
  minPrice?: number;
  operator?: string;
}): Promise<BoughtNumber> {
  const res = await call("getNumber", {
    service: opts.service,
    country: opts.country,
    maxPrice: opts.maxPrice,
    minPrice: opts.minPrice,
    operator: opts.operator,
  });
  if (!res.startsWith("ACCESS_NUMBER")) {
    throw makeError(res);
  }
  const parts = res.split(":");
  return {
    activationId: parts[1] ?? "",
    phoneNumber: parts[2] ?? "",
  };
}

export type StatusResult =
  | { kind: "WAIT" }
  | { kind: "WAIT_RETRY"; lastCode: string }
  | { kind: "OK"; code: string }
  | { kind: "CANCEL" }
  | { kind: "UNKNOWN"; raw: string };

export async function getStatus(activationId: string): Promise<StatusResult> {
  const res = await call("getStatus", { id: activationId });
  if (res === "STATUS_WAIT_CODE") return { kind: "WAIT" };
  if (res.startsWith("STATUS_WAIT_RETRY")) {
    return { kind: "WAIT_RETRY", lastCode: res.split(":")[1] ?? "" };
  }
  if (res === "STATUS_CANCEL") return { kind: "CANCEL" };
  if (res.startsWith("STATUS_OK")) {
    return { kind: "OK", code: res.split(":").slice(1).join(":") };
  }
  return { kind: "UNKNOWN", raw: res };
}

export async function setStatus(
  activationId: string,
  status: 1 | 3 | 6 | 8,
): Promise<string> {
  const res = await call("setStatus", { id: activationId, status });
  return res;
}

export interface PriceMap {
  // country -> service -> { cost, count }
  [country: string]: {
    [service: string]: { cost: number; count: number };
  };
}

export async function getPrices(opts: {
  service?: string;
  country?: string;
}): Promise<PriceMap> {
  const res = await call("getPrices", {
    service: opts.service,
    country: opts.country,
  });
  try {
    return JSON.parse(res) as PriceMap;
  } catch {
    return {};
  }
}

export interface ServiceListItem {
  code: string;
  name: string;
}

export async function getServicesList(): Promise<ServiceListItem[]> {
  const res = await call("getServicesList");
  try {
    const parsed = JSON.parse(res) as {
      status?: string;
      services?: ServiceListItem[];
    };
    return parsed.services ?? [];
  } catch {
    return [];
  }
}
