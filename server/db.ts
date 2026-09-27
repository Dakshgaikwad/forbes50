import { and, desc, eq, like, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { InsertUser, articles, authors, categories, users } from "../drizzle/schema";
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
    .select({ article: articles, author: authors, category: categories })
    .from(articles)
    .leftJoin(authors, eq(articles.authorId, authors.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishAt), desc(articles.createdAt))
    .limit(limit);
}

export async function getPublishedArticleBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({ article: articles, author: authors, category: categories })
    .from(articles)
    .leftJoin(authors, eq(articles.authorId, authors.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);
  return result[0];
}

export async function getArticleBySourceId(sourceId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(articles).where(eq(articles.sourceId, sourceId)).limit(1);
  return result[0];
}

export async function listPublishedSiteEntities() {
  const db = await getDb();
  if (!db) return { articles: [], authors: [], categories: [] };
  const [publishedArticles, publishedAuthors, publishedCategories] = await Promise.all([
    db.select({ slug: articles.slug, modifiedAt: articles.modifiedAt }).from(articles).where(eq(articles.status, "published")),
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
    .select({ article: articles, author: authors, category: categories })
    .from(articles)
    .leftJoin(authors, eq(articles.authorId, authors.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(eq(articles.status, "published"), or(like(articles.title, pattern), like(articles.dek, pattern), like(authors.name, pattern), like(categories.name, pattern))))
    .orderBy(desc(articles.publishAt))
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
