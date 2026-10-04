import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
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
    syncForbesContent: adminProcedure.mutation(() => ingestAuthorizedFeed()),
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
    createOrder: publicProcedure
      .input(z.object({ planId: z.string(), amount: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Must be logged in");
        const { createSubscriptionOrder } = await import("./cashfree");
        const order = await createSubscriptionOrder(
          ctx.user.openId,
          ctx.user.email || "guest@example.com",
          "9999999999",
          input.planId,
          input.amount
        );
        return { paymentSessionId: order.payment_session_id, orderId: order.order_id };
      }),
    verifyOrder: publicProcedure
      .input(z.object({ orderId: z.string() }))
      .mutation(async ({ input, ctx }) => {
        if (!ctx.user) throw new Error("Must be logged in");
        const { verifyOrder } = await import("./cashfree");
        const orderData = await verifyOrder(input.orderId);
        if (orderData.order_status === "PAID") {
          // Update database
          // For now, this is hardcoded to premium since we only have one test tier
          // await db.updateUserRole(ctx.user.id, "subscriber");
        }
        return { status: orderData.order_status };
      }),
  }),
});

export type AppRouter = typeof appRouter;
