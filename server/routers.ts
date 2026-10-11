import * as fs from "fs";
import * as path from "path";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { articles, media } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { ingestAuthorizedFeed } from "./editorialIngestion";

function sanitizeUser(user: NonNullable<typeof import("../drizzle/schema").users.$inferSelect> | null | undefined) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    lastSignedIn: user.lastSignedIn,
  };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => sanitizeUser(opts.ctx.user)),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  people: router({
    bySlug: publicProcedure.input(z.object({ slug: z.string().trim().min(1).max(180) })).query(({ input }) => db.getPersonBySlug(input.slug)),
  }),
  companies: router({
    bySlug: publicProcedure.input(z.object({ slug: z.string().trim().min(1).max(180) })).query(({ input }) => db.getCompanyBySlug(input.slug)),
  }),
  authors: router({
    bySlug: publicProcedure.input(z.object({ slug: z.string().trim().min(1).max(180) })).query(({ input }) => db.getAuthorBySlug(input.slug)),
  }),
  homepage: router({
    modules: publicProcedure.query(() => db.listHomepageModules()),
  }),

  editorial: router({
    latest: publicProcedure.query(() => db.listPublishedArticles()),
    bySlug: publicProcedure.input(z.object({ slug: z.string().trim().min(1).max(220) })).query(({ input }) => db.getPublishedArticleBySlug(input.slug)),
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
    
    syncForbesContent: adminProcedure.mutation(() => ingestAuthorizedFeed()),
    getEditorialFeed: adminProcedure.query(async () => {
      const published = await db.listPublishedArticles(50);
      return published.map(item => ({
        id: item.article.id,
        title: item.article.title,
        slug: item.article.slug,
        dek: item.article.dek,
        author: item.author?.name,
        category: item.category?.name,
        publishAt: item.article.publishAt,
      }));
    }),
  }),

  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email().max(320),
        source: z.string().max(100).optional(),
        name: z.string().max(180).optional(),
      }))
      .mutation(({ input }) => db.upsertNewsletterSubscriber(input)),
  }),

  subscription: router({
    simulateCheckout: protectedProcedure
      .input(z.object({
        plan: z.string().min(1).max(100),
        amount: z.number().positive(),
        paymentMethod: z.string().min(1).max(50),
      }))
      .mutation(async ({ input, ctx }) => {
        // Enforce user ownership - uses authenticated context user id strictly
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
          entityId: 0,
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
