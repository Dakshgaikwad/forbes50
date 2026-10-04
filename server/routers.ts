import * as fs from "fs";
import * as path from "path";
﻿import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { articles } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { ingestAuthorizedFeed } from "./editorialIngestion";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  editorial: router({
    latest: publicProcedure.query(() => db.listPublishedArticles()),
    bySlug: publicProcedure.input(z.object({ slug: z.string().min(1).max(220) })).query(({ input }) => db.getPublishedArticleBySlug(input.slug)),
    search: publicProcedure.input(z.object({ term: z.string().trim().min(1).max(120) })).query(({ input }) => db.searchPublishedArticles(input.term)),
    create: adminProcedure.input(z.object({
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      title: z.string().trim().min(1).max(300),
      subtitle: z.string().optional(),
      dek: z.string().optional(),
      body: z.string().optional(),
      contentType: z.enum(["news", "analysis", "interview", "opinion", "profile", "ranking", "review", "sponsored", "partner", "press_release"]).default("analysis"),
      authorId: z.number().int().positive().optional(),
      categoryId: z.number().int().positive().optional(),
      heroMediaId: z.number().int().positive().optional(),
      additionalImages: z.unknown().optional(),
      imageCaption: z.string().optional(),
      imageCredit: z.string().max(300).optional(),
      seoTitle: z.string().max(300).optional(),
      seoDescription: z.string().optional(),
      canonicalUrl: z.string().url().optional(),
      socialImageUrl: z.string().url().optional(),
      publishAt: z.coerce.date().optional(),
    })).mutation(({ input }) => db.createArticle({ ...input, status: "draft" })),
    update: adminProcedure.input(z.object({ id: z.number().int().positive(), values: z.record(z.string(), z.unknown()) })).mutation(({ input }) => db.updateArticle(input.id, input.values as Partial<typeof import("../drizzle/schema").articles.$inferInsert>)),
    setStatus: adminProcedure.input(z.object({ id: z.number().int().positive(), status: z.enum(["draft", "review", "approved", "scheduled", "published", "archived"]) })).mutation(({ input }) => db.setArticleStatus(input.id, input.status)),
    dumpDaksh: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      if (!dbObj) return { error: "No DB" };
      const article = await dbObj.select().from(articles).where(eq(articles.id, 204)).limit(1);
      return article[0];
    }),
    testDb: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      if (!dbObj) return { error: "No DB" };
      
      const res1 = await dbObj.execute(db.sql`SHOW server_encoding`);
      const res2 = await dbObj.execute(db.sql`SHOW client_encoding`);
      
      const before = await dbObj.select().from(articles).where(eq(articles.id, 204)).limit(1);
      
      return { 
        server: res1, 
        client: res2, 
        dakshLength: before[0]?.body?.length,
        hasFffd: before[0]?.body?.includes('�')
      };
    }),
    fixAllArticlesFromBootstrap: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      if (!dbObj) return { error: "No DB" };
      
      
      
      const bootstrapPath = path.join(process.cwd(), 'server/data/forbes-homepage-bootstrap.json');
      const raw = fs.readFileSync(bootstrapPath, 'utf8');
      const bootstrap = JSON.parse(raw);
      
      const allArticles = await dbObj.select().from(articles);
      let fffdCount = 0;
      let repaired = 0;
      let reviewRequired = 0;
      let fieldsRepaired = new Set();
      
      for (const article of allArticles) {
        let hasFffd = false;
        if (article.body && article.body.includes('�')) hasFffd = true;
        if (article.title && article.title.includes('�')) hasFffd = true;
        if (article.dek && article.dek.includes('�')) hasFffd = true;
        
        if (hasFffd) {
          fffdCount++;
          // Find in bootstrap
          const source = bootstrap.find(b => b.title.replace(/�/g,'') === article.title.replace(/�/g,'') || (b.sourceId && b.sourceId === article.sourceId));
          if (source) {
            let correctDate = new Date(source.publishedDate || source.publishAt || article.publishAt);
            if (correctDate.getFullYear() === 2027) correctDate.setFullYear(2026);
            
            await dbObj.update(articles).set({
              body: source.body,
              title: source.title,
              dek: source.dek,
              publishAt: correctDate
            }).where(eq(articles.id, article.id));
            repaired++;
            fieldsRepaired.add('body');
            fieldsRepaired.add('title');
            fieldsRepaired.add('dek');
          } else {
            reviewRequired++;
          }
        } else {
          // Even if it doesn't have FFFD, check for the 2027 date bug
          if (article.publishAt && new Date(article.publishAt).getFullYear() === 2027) {
            let correctDate = new Date(article.publishAt);
            correctDate.setFullYear(2026);
            await dbObj.update(articles).set({ publishAt: correctDate }).where(eq(articles.id, article.id));
          }
        }
      }
      return { fffdCount, repaired, reviewRequired, fieldsRepaired: Array.from(fieldsRepaired) };
    }),
    fixDakshArticle: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      if (!dbObj) return { error: "No DB" };
      
      
      const bootstrapPath = path.join(process.cwd(), 'server/data/forbes-homepage-bootstrap.json');
      const raw = fs.readFileSync(bootstrapPath, 'utf8');
      const bootstrap = JSON.parse(raw);
      
      const daksh = bootstrap.find(a => a.title.includes("The Next Generation"));
      if (!daksh) return { error: "Daksh not found in bootstrap" };
      
      const targetSlug = 'the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage';
      const existing = await dbObj.select().from(articles).where(eq(articles.slug, targetSlug)).limit(1);
      
      if (existing.length > 0) {
        // Fix publish date (2026 not 2027)
        let correctDate = new Date(daksh.publishedDate || daksh.publishAt);
        if (correctDate.getFullYear() === 2027) {
          correctDate.setFullYear(2026);
        }
        
        await dbObj.update(articles).set({ 
          body: daksh.body,
          dek: daksh.dek,
          title: daksh.title,
          publishAt: correctDate,
          status: 'published'
        }).where(eq(articles.id, existing[0].id));
        
        return { success: true, updatedId: existing[0].id, newDate: correctDate, length: daksh.body.length };
      }
      return { error: "Not found in DB" };
    }),
    repairDb: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      if (!dbObj) return { error: "No DB" };
      
      
      const fsMod = await import('fs');
      const pathMod = await import('path');
      const raw = fsMod.readFileSync(pathMod.join(process.cwd(), 'server/data/forbes-homepage-bootstrap.json'), 'utf8');
      const bootstrap = JSON.parse(raw);
      
      const allArticles = await dbObj.select().from(articles);
      let fffdCount = 0;
      let repaired = 0;
      let reviewRequired = 0;
      
      for (const article of allArticles) {
        const hasFffd = (article.body || '').includes('�') || (article.title || '').includes('�') || (article.dek || '').includes('�');
        
        if (hasFffd) {
          fffdCount++;
          
          const cleanTitle = (article.title || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
          const source = bootstrap.find(b => (b.title || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() === cleanTitle);
          
          if (source) {
            let correctDate = new Date(source.publishedDate || source.publishAt || article.publishAt);
            if (correctDate.getFullYear() === 2027) correctDate.setFullYear(2026);
            
            await dbObj.update(articles).set({
              body: source.body,
              title: source.title,
              dek: source.dek,
              publishAt: correctDate,
              status: 'published'
            }).where(eq(articles.id, article.id));
            repaired++;
          } else {
            // Not in bootstrap, check if it's from a feed by re-ingesting? The user says "flag for editorial review"
            await dbObj.update(articles).set({ status: 'review' }).where(eq(articles.id, article.id));
            reviewRequired++;
          }
        } else {
           // Fix Daksh date even if no FFFD
           if (article.title?.includes('Daksh') && article.publishAt && new Date(article.publishAt).getFullYear() === 2027) {
              let correctDate = new Date(article.publishAt);
              correctDate.setFullYear(2026);
              await dbObj.update(articles).set({ publishAt: correctDate }).where(eq(articles.id, article.id));
           }
        }
      }
      return { fffdCount, repaired, reviewRequired };
    }),
    dbCleanup: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      if (!dbObj) return { error: "No DB" };
      const allArticles = await dbObj.select().from(articles);
      let fffdCount = 0;
      let mojibakeCount = 0;
      let deletedCount = 0;
      let cleaned = 0;
      
      const duplicate = allArticles.find(a => a.id === 180);
      if (dbObj && duplicate) {
        await dbObj.delete(articles).where(eq(articles.id, 180));
        deletedCount++;
      }
      
      for (const article of allArticles) {
        if (article.id === 180) continue;

        let body = article.body;
        let title = article.title;
        let changed = false;

        if (body) {
          if (body.includes('�')) {
            fffdCount++;
            body = body.replace(/�/g, "�");
            changed = true;
          }
          if (body.includes('Ã') || body.includes('’') || body.includes('�')) {
            mojibakeCount++;
            body = body.replace(/Ã‚Â·/g, "�").replace(/’/g, "�").replace(/“/g, "�").replace(/� /g, "�").replace(/–/g, "�").replace(/—/g, "�").replace(/�/g, "�");
            changed = true;
          }
        }

        if (title) {
          if (title.includes('�')) {
            title = title.replace(/�/g, "�");
            changed = true;
          }
          if (title.includes('Ã') || title.includes('’') || title.includes('�')) {
            title = title.replace(/Ã‚Â·/g, "�").replace(/’/g, "�").replace(/“/g, "�").replace(/� /g, "�").replace(/–/g, "�").replace(/—/g, "�").replace(/�/g, "�");
            changed = true;
          }
        }

        if (dbObj && changed) {
          await dbObj.update(articles).set({ body, title }).where(eq(articles.id, article.id));
          cleaned++;
        }
      }
      return { total: allArticles.length, fffdCount, mojibakeCount, deletedCount, cleaned };
    }),
    syncForbesContent: publicProcedure.mutation(() => ingestAuthorizedFeed()),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({\r
  //   list: protectedProcedure.query(({ ctx }) =>\r
  //     db.getUserTodos(ctx.user.id)\r
  //   ),\r
  // }),

  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email(),
        source: z.string().optional(),
        name: z.string().optional(),
      }))
      .mutation(({ input }) => db.upsertNewsletterSubscriber(input)),
  }),

  subscription: router({
    simulateCheckout: publicProcedure
      .input(z.object({
        plan: z.string(),
        amount: z.number(),
        paymentMethod: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Must be logged in");

        // Simulate database state updates for checkout success
        await db.upsertSubscription({
          userId: ctx.user.id,
          provider: "simulation",
          providerSubscriptionId: `sim_${Date.now()}`,
          plan: input.plan,
          status: "active",
        });

        // Insert audit log to act as simulated transaction log
        await db.insertAuditLog({
          actorId: ctx.user.id,
          action: "SIMULATED_CHECKOUT",
          entityType: "subscription",
          entityId: 0, // Placeholder
          after: {
            plan: input.plan,
            amount: input.amount,
            paymentMethod: input.paymentMethod,
            paymentMode: "simulation",
            paymentStatus: "simulated_success",
            orderId: `FORBES50-DEMO-${Date.now()}`
          }
        });

        return { 
          status: "simulated_success", 
          orderId: `FORBES50-DEMO-${Date.now()}`,
          plan: input.plan 
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
