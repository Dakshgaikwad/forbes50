import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { InsertUser, articles, articleTags, authors, categories, media, newsletters, tags, users, subscriptions, auditLogs, people, companies, homepageModules } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
let _pool: Pool | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && ENV.databaseUrl) {
    try {
      _pool = new Pool({ connectionString: ENV.databaseUrl });
      _db = drizzle(_pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onConflictDoUpdate({
      target: users.openId,
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function listPublishedArticles(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ article: articles, author: authors, category: categories, heroMedia: media })
    .from(articles)
    .leftJoin(authors, eq(articles.authorId, authors.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .leftJoin(media, eq(articles.heroMediaId, media.id))
    .where(eq(articles.status, "published"))
    .orderBy(sql`${articles.publishAt} DESC NULLS LAST`, desc(articles.createdAt))
    .limit(limit);
}

export async function getPublishedArticleBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({ article: articles, author: authors, category: categories, heroMedia: media })
    .from(articles)
    .leftJoin(authors, eq(articles.authorId, authors.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .leftJoin(media, eq(articles.heroMediaId, media.id))
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);
  return result[0];
}


export async function getPersonBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(people).where(eq(people.slug, slug)).limit(1);
  return result[0];
}

export async function getCompanyBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(companies).where(eq(companies.slug, slug)).limit(1);
  return result[0];
}

export async function getAuthorBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(authors).where(eq(authors.slug, slug)).limit(1);
  return result[0];
}

export async function listHomepageModules() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(homepageModules).where(eq(homepageModules.active, 1)).orderBy(homepageModules.sortOrder);
}

export async function getArticleBySourceId(sourceId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(articles).where(eq(articles.sourceId, sourceId)).limit(1);
  return result[0];
}

export async function updateArticleBySourceId(sourceId: string, input: Partial<typeof articles.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const result = await db.update(articles).set({ ...input, modifiedAt: input.modifiedAt ?? new Date() }).where(eq(articles.sourceId, sourceId)).returning({ id: articles.id });
  return result[0]?.id;
}

export async function upsertExternalMedia(input: { url: string; altText?: string | null; credit?: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const existing = await db.select({ id: media.id }).from(media).where(eq(media.url, input.url)).limit(1);
  if (existing[0]) return { id: existing[0].id, created: false };
  const result = await db.insert(media).values({
    filename: input.url.split("/").pop() || "authorized-media",
    url: input.url,
    fileKey: input.url,
    mimeType: "application/octet-stream",
    altText: input.altText ?? input.credit ?? null,
  }).returning({ id: media.id });
  return { id: result[0]?.id, created: true };
}

export async function upsertAuthor(input: { name: string; slug: string; profileUrl?: string | null }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const existing = await db.select({ id: authors.id }).from(authors).where(eq(authors.slug, input.slug)).limit(1);
  if (existing[0]) {
    await db.update(authors).set({ name: input.name, profileUrl: input.profileUrl ?? null }).where(eq(authors.id, existing[0].id));
    return { id: existing[0].id, created: false };
  }
  const result = await db.insert(authors).values(input).onConflictDoUpdate({
    target: authors.slug,
    set: { name: input.name, profileUrl: input.profileUrl ?? null },
  }).returning({ id: authors.id });
  return { id: result[0]?.id, created: true };
}

export async function upsertCategory(input: { name: string; slug: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const result = await db.insert(categories).values(input).onConflictDoUpdate({
    target: categories.slug,
    set: { name: input.name },
  }).returning({ id: categories.id });
  return result[0]?.id;
}

export async function upsertTag(input: { name: string; slug: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const result = await db.insert(tags).values(input).onConflictDoUpdate({
    target: tags.slug,
    set: { name: input.name },
  }).returning({ id: tags.id });
  return result[0]?.id;
}

export async function replaceArticleTags(articleId: number, tagIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.delete(articleTags).where(eq(articleTags.articleId, articleId));
  if (tagIds.length) await db.insert(articleTags).values(tagIds.map(tagId => ({ articleId, tagId })));
}

export async function listPublishedSiteEntities() {
  const db = await getDb();
  if (!db) return { articles: [], authors: [], categories: [] };
  const [publishedArticles, publishedAuthors, publishedCategories] = await Promise.all([
    db.select({ slug: articles.slug, modifiedAt: articles.modifiedAt, heroMediaId: articles.heroMediaId }).from(articles).where(eq(articles.status, "published")),
    db.select({ slug: authors.slug }).from(authors).innerJoin(articles, eq(authors.id, articles.authorId)).where(eq(articles.status, "published")),
    db.select({ slug: categories.slug }).from(categories).innerJoin(articles, eq(categories.id, articles.categoryId)).where(eq(articles.status, "published")),
  ]);
  return { articles: publishedArticles, authors: publishedAuthors, categories: publishedCategories };
}

export async function searchPublishedArticles(term: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  const pattern = `%${term}%`;
  return db
    .select({ article: articles, author: authors, category: categories, heroMedia: media })
    .from(articles)
    .leftJoin(authors, eq(articles.authorId, authors.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .leftJoin(media, eq(articles.heroMediaId, media.id))
    .where(and(eq(articles.status, "published"), or(
      like(articles.title, pattern), 
      like(articles.dek, pattern), 
      like(articles.body, pattern),
      like(authors.name, pattern), 
      like(categories.name, pattern)
    )))
    .orderBy(sql`${articles.publishAt} DESC NULLS LAST`)
    .limit(limit);
}

export async function createArticle(input: typeof articles.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const result = await db.insert(articles).values(input).returning({ id: articles.id });
  return result[0]?.id;
}

export async function updateArticle(id: number, input: Partial<typeof articles.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.update(articles).set({ ...input, modifiedAt: new Date() }).where(eq(articles.id, id));
}

export async function setArticleStatus(id: number, status: typeof articles.$inferSelect.status) {
  return updateArticle(id, { status, publishAt: status === "published" ? new Date() : undefined });
}

export async function upsertNewsletterSubscriber(input: {
  email: string;
  name?: string;
  source?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const result = await db
    .insert(newsletters)
    .values({
      email: input.email.toLowerCase().trim(),
      name: input.name ?? null,
      source: input.source ?? "website",
      status: "subscribed",
    })
    .onConflictDoUpdate({
      target: newsletters.email,
      set: { status: "subscribed", name: input.name ?? undefined },
    })
    .returning({ id: newsletters.id });
  return { success: true, id: result[0]?.id };
}


export async function upsertSubscription(input: typeof subscriptions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  
  const existing = await db.select().from(subscriptions).where(eq(subscriptions.userId, input.userId!));
  if (existing.length > 0) {
    await db.update(subscriptions).set({ ...input, updatedAt: new Date() }).where(eq(subscriptions.userId, input.userId!));
  } else {
    await db.insert(subscriptions).values(input);
  }
}

export async function insertAuditLog(input: typeof auditLogs.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.insert(auditLogs).values(input);
}
