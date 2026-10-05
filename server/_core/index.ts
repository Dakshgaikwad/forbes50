import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { ENV } from "./env";
import * as db from "../db";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  
  app.get("/rss.xml", async (_req, res) => {
    try {
      const siteUrl = ENV.siteUrl || "https://www.forbes50.com";
      const dbObj = await db.getDb();
      if (!dbObj) {
        return res.status(500).send("Database not configured");
      }
      
      const published = await db.listPublishedArticles();

      let xml = `<?xml version="1.0" encoding="UTF-8" ?>\n<rss version="2.0">\n<channel>\n`;
      xml += `<title>FORBES50</title>\n`;
      xml += `<link>${siteUrl}</link>\n`;
      xml += `<description>Independent reporting and sharp analysis for the people building what comes next.</description>\n`;
      
      for (const item of published) {
        xml += `<item>\n`;
        xml += `<title>${item.article.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>\n`;
        xml += `<link>${siteUrl}/article/${item.article.slug}</link>\n`;
        if (item.article.dek) xml += `<description>${item.article.dek.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</description>\n`;
        if (item.author) xml += `<author>${item.author.name}</author>\n`;
        if (item.category) xml += `<category>${item.category.name}</category>\n`;
        if (item.article.publishAt) xml += `<pubDate>${item.article.publishAt.toUTCString()}</pubDate>\n`;
        xml += `</item>\n`;
      }
      
      xml += `</channel>\n</rss>`;
      
      res.type("application/rss+xml").send(xml);
    } catch (e) {
      console.error("Error generating RSS", e);
      res.status(500).send("Error generating RSS");
    }
  });

  app.get("/robots.txt", (_req, res) => {
    const siteUrl = ENV.siteUrl || "https://www.forbes50.com";
    res.type("text/plain").send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /account
Disallow: /login
Disallow: /api/
Sitemap: ${siteUrl}/sitemap.xml
`);
  });
  app.get("/sitemap.xml", async (_req, res) => {
    const siteUrl = ENV.siteUrl || "https://www.forbes50.com";
    const articles = await db.listPublishedArticles(1000);
    const categories = ["business", "entrepreneurship", "billionaires", "money", "innovation", "technology", "leadership", "lifestyle", "real-estate", "education", "healthcare", "ai", "careers", "politics", "reviews", "lists", "advisor", "digital-assets", "games", "newsletters", "finance", "markets", "startups", "investing", "companies", "culture", "opinion", "interviews"];
    const basePaths = ["", "rankings", "people/daksh-sagar-gaikwad", ...categories];
    
    let urls = basePaths.map(path => `<url><loc>${siteUrl}/${path}</loc></url>`).join("");
    
    urls += articles.map(item => {
      let xml = `<url><loc>${siteUrl}/article/${item.article.slug}</loc>`;
      if (item.heroMedia?.url) {
        xml += `<image:image><image:loc>${(item.heroMedia.url.startsWith('http') ? item.heroMedia.url : siteUrl + item.heroMedia.url).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</image:loc></image:image>`;
      }
      xml += `</url>`;
      return xml;
    }).join("");
    
    res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`);
  });
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
