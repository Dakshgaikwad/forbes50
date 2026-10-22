import type { Express } from "express";
import { ENV } from "./env";

export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/*", async (req, res) => {
    const rawKey = (req.params as Record<string, string>)[0];
    if (!rawKey) {
      res.status(400).send("Missing storage key");
      return;
    }

    // Security hardening: sanitize key against path traversal and null-byte injection
    const key = decodeURIComponent(rawKey);
    if (key.includes("..") || key.includes("\0") || key.startsWith("/") || key.startsWith("\\")) {
      res.status(400).send("Invalid storage path");
      return;
    }

    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      res.status(500).send("Storage proxy not configured");
      return;
    }

    try {
      const forgeUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
      );
      forgeUrl.searchParams.set("path", key);

      const forgeResp = await fetch(forgeUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });

      if (!forgeResp.ok) {
        // Redact upstream response details from public visitors
        res.status(502).send("Storage backend error");
        return;
      }

      const { url } = (await forgeResp.json()) as { url: string };
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }

      res.set("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
      res.redirect(307, url);
    } catch (err) {
      // Generic error response to client, stack trace kept server-side only
      console.error("[StorageProxy] proxy request failed:", err instanceof Error ? err.message : "Unknown error");
      res.status(502).send("Storage proxy error");
    }
  });
}
