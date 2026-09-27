import { ENV } from "./_core/env";

export type MarketSnapshot = { provider: string; fetchedAt: string; quotes: unknown[] };

export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  if (ENV.marketDataProvider === "none" || !ENV.marketDataBaseUrl || !ENV.marketDataApiKey) {
    return { provider: ENV.marketDataProvider, fetchedAt: new Date().toISOString(), quotes: [] };
  }
  const response = await fetch(`${ENV.marketDataBaseUrl.replace(/\/$/, "")}/quotes`, {
    headers: { accept: "application/json", authorization: `Bearer ${ENV.marketDataApiKey}` },
  });
  if (!response.ok) throw new Error(`Market data provider returned HTTP ${response.status}`);
  const payload = await response.json() as { quotes?: unknown[] };
  return { provider: ENV.marketDataProvider, fetchedAt: new Date().toISOString(), quotes: payload.quotes ?? [] };
}