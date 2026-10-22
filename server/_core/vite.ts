import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

import { injectRouteMetadata } from "../metaInjector";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      let page = await vite.transformIndexHtml(url, template);
      page = await injectRouteMetadata(page, req.originalUrl || req.url || "/");
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.use(
    express.static(distPath, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`) || filePath.includes("/assets/")) {
          // Content-hashed bundle assets (JS, CSS) — immutable 1 year
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (/\.(jpg|jpeg|png|webp|avif|ico|svg|woff2?)$/i.test(filePath)) {
          // Media and fonts — 7 days with revalidation
          res.setHeader("Cache-Control", "public, max-age=604800, stale-while-revalidate=86400");
        } else {
          // Other static files — 1 day
          res.setHeader("Cache-Control", "public, max-age=86400");
        }
      },
    })
  );

  // fall through to index.html if the file doesn't exist, injecting dynamic route metadata
  app.use("*", async (req, res, next) => {
    const indexPath = path.resolve(distPath, "index.html");
    try {
      const rawHtml = await fs.promises.readFile(indexPath, "utf-8");
      const page = await injectRouteMetadata(rawHtml, req.originalUrl || req.url || "/");
      res.setHeader("Cache-Control", "no-cache, must-revalidate");
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      next(e);
    }
  });
}
