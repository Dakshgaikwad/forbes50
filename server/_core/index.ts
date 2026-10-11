import { people, companies, authors } from "../../drizzle/schema";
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

// In-memory rate limiting map for basic abuse prevention on sensitive endpoints
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxRequests = 60, windowMs = 60000) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // With 'trust proxy' set, req.ip safely resolves the immediate reverse proxy's forwarded client IP
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const entry = rateLimitMap.get(ip);

    if (!entry || now > entry.resetAt) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }

    entry.count++;
    next();
  };
}

// Periodic cleanup of rateLimitMap to prevent unbounded memory growth
setInterval(() => {
  const now = Date.now();
  rateLimitMap.forEach((value, key) => {
    if (now > value.resetAt) {
      rateLimitMap.delete(key);
    }
  });
}, 300000);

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

  // Enable trust proxy for safe client IP resolution behind reverse proxies (Render / Cloudflare)
  app.set("trust proxy", 1);

  // Disable x-powered-by header to avoid information disclosure
  app.disable("x-powered-by");

  // Production-grade security headers middleware
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
    if (process.env.NODE_ENV === "production" || ENV.isProduction) {
      // HSTS enabled for 1 year with includeSubDomains; preload omitted until verified across all subdomains
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  // Configure body parser with bounded limits (10mb JSON / 10mb urlencoded)
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  // Register hardened storage proxy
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
      console.error("Error generating RSS:", e instanceof Error ? e.message : "Unknown error");
      res.status(500).send("Error generating RSS");
    }
  });

  app.get("/robots.txt", (_req, res) => {
    const siteUrl = ENV.siteUrl || "https://www.forbes50.com";
    res.type("text/plain").send(`User-agent: *
Allow: /

# Private application and administrative routes
Disallow: /admin
Disallow: /editorial-cms
Disallow: /account
Disallow: /login
Disallow: /signup
Disallow: /register
Disallow: /forgot-password
Disallow: /api/

Sitemap: ${siteUrl}/sitemap.xml
`);
  });

  app.get("/sitemap.xml", async (_req, res) => {
    const siteUrl = ENV.siteUrl || "https://www.forbes50.com";
    const articles = await db.listPublishedArticles(1000);
    const dbObj = await db.getDb();
    
    // Additional dynamic entities for the publication
    let extraUrls = "";
    if (dbObj) {
      const peopleRecords = await dbObj.select().from(people);
      const companiesRecords = await dbObj.select().from(companies);
      const authorsRecords = await dbObj.select().from(authors);
      extraUrls += peopleRecords.map(p => `<url><loc>${siteUrl}/people/${p.slug}</loc></url>`).join("");
      extraUrls += companiesRecords.map(c => `<url><loc>${siteUrl}/companies/${c.slug}</loc></url>`).join("");
      extraUrls += authorsRecords.map(a => `<url><loc>${siteUrl}/authors/${a.slug}</loc></url>`).join("");
    }

    const categories = ["business", "entrepreneurship", "billionaires", "money", "innovation", "technology", "leadership", "lifestyle", "real-estate", "education", "healthcare", "ai", "careers", "politics", "reviews", "lists", "advisor", "digital-assets", "games", "newsletters", "finance", "markets", "startups", "investing", "companies", "culture", "opinion", "interviews"];
    const staticPages = [
      "", "about", "corporate", "editorial-standards", "fact-checking", "ethics",
      "advertising", "contributors", "contact", "careers", "newsletters",
      "newsroom", "corrections", "content-license", "accessibility",
      "privacy", "terms", "rankings", "search", "people/daksh-sagar-gaikwad"
    ];
    
    let urls = "";
    urls += staticPages.map(page => `<url><loc>${siteUrl}${page ? '/' + page : ''}</loc></url>`).join("");
    urls += categories.map(cat => `<url><loc>${siteUrl}/${cat}</loc></url>`).join("");
    urls += extraUrls;
    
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

  // tRPC API with rate limiting and secure context
  app.use(
    "/api/trpc",
    rateLimit(120, 60000),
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
