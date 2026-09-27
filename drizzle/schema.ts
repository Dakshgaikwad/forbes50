import { int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "editor", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const authors = mysqlTable("authors", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  role: varchar("role", { length: 180 }),
  bio: text("bio"),
  photoUrl: text("photoUrl"),
  socialLinks: json("socialLinks"),
  email: varchar("email", { length: 320 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description"),
  sortOrder: int("sortOrder").default(0).notNull(),
});

export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  title: varchar("title", { length: 300 }).notNull(),
  subtitle: text("subtitle"),
  dek: text("dek"),
  body: text("body"),
  contentType: mysqlEnum("contentType", ["news", "analysis", "interview", "opinion", "profile", "ranking", "review", "sponsored", "partner", "press_release"]).default("analysis").notNull(),
  status: mysqlEnum("status", ["draft", "review", "approved", "scheduled", "published", "archived"]).default("draft").notNull(),
  authorId: int("authorId").references(() => authors.id),
  categoryId: int("categoryId").references(() => categories.id),
  heroMediaId: int("heroMediaId"),
  seoTitle: varchar("seoTitle", { length: 300 }),
  seoDescription: text("seoDescription"),
  canonicalUrl: text("canonicalUrl"),
  socialImageUrl: text("socialImageUrl"),
  publishAt: timestamp("publishAt"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tags = mysqlTable("tags", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
});

export const articleTags = mysqlTable("articleTags", {
  articleId: int("articleId").notNull().references(() => articles.id),
  tagId: int("tagId").notNull().references(() => tags.id),
});

export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  filename: varchar("filename", { length: 255 }).notNull(),
  url: text("url").notNull(),
  fileKey: text("fileKey").notNull(),
  mimeType: varchar("mimeType", { length: 100 }).notNull(),
  width: int("width"),
  height: int("height"),
  fileSize: int("fileSize"),
  altText: text("altText"),
  uploadedBy: int("uploadedBy").references(() => users.id),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
});

export const people = mysqlTable("people", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  title: varchar("title", { length: 180 }),
  companyId: int("companyId"),
  portraitMediaId: int("portraitMediaId"),
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  industry: varchar("industry", { length: 160 }),
  location: varchar("location", { length: 160 }),
  logoMediaId: int("logoMediaId"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const lists = mysqlTable("lists", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 220 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  description: text("description"),
  year: int("year"),
  categoryId: int("categoryId").references(() => categories.id),
  methodology: text("methodology"),
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const listMembers = mysqlTable("listMembers", {
  id: int("id").autoincrement().primaryKey(),
  listId: int("listId").notNull().references(() => lists.id),
  personId: int("personId").references(() => people.id),
  name: varchar("name", { length: 180 }).notNull(),
  company: varchar("company", { length: 180 }),
  role: varchar("role", { length: 180 }),
  rank: int("rank").notNull(),
  category: varchar("category", { length: 120 }),
  description: text("description"),
  metric: varchar("metric", { length: 100 }),
  profileLink: text("profileLink"),
});

export const newsletters = mysqlTable("newsletters", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 180 }),
  status: mysqlEnum("status", ["subscribed", "unsubscribed", "pending"]).default("pending").notNull(),
  source: varchar("source", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  provider: varchar("provider", { length: 50 }),
  providerCustomerId: varchar("providerCustomerId", { length: 180 }),
  providerSubscriptionId: varchar("providerSubscriptionId", { length: 180 }),
  plan: varchar("plan", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["trialing", "active", "past_due", "canceled", "incomplete"]).default("incomplete").notNull(),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const savedArticles = mysqlTable("savedArticles", {
  userId: int("userId").notNull().references(() => users.id),
  articleId: int("articleId").notNull().references(() => articles.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const homepageModules = mysqlTable("homepageModules", {
  id: int("id").autoincrement().primaryKey(),
  moduleType: varchar("moduleType", { length: 80 }).notNull(),
  label: varchar("label", { length: 120 }),
  config: json("config"),
  sortOrder: int("sortOrder").default(0).notNull(),
  active: int("active").default(1).notNull(),
  updatedBy: int("updatedBy").references(() => users.id),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const ads = mysqlTable("ads", {
  id: int("id").autoincrement().primaryKey(),
  slot: varchar("slot", { length: 80 }).notNull(),
  advertiser: varchar("advertiser", { length: 180 }),
  creativeUrl: text("creativeUrl"),
  clickUrl: text("clickUrl"),
  sponsoredLabel: varchar("sponsoredLabel", { length: 120 }).default("ADVERTISEMENT"),
  active: int("active").default(0).notNull(),
  startsAt: timestamp("startsAt"),
  endsAt: timestamp("endsAt"),
});

export const analyticsEvents = mysqlTable("analyticsEvents", {
  id: int("id").autoincrement().primaryKey(),
  eventType: varchar("eventType", { length: 80 }).notNull(),
  path: text("path"),
  articleId: int("articleId").references(() => articles.id),
  categoryId: int("categoryId").references(() => categories.id),
  userId: int("userId").references(() => users.id),
  sessionId: varchar("sessionId", { length: 180 }),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const comments = mysqlTable("comments", {
  id: int("id").autoincrement().primaryKey(),
  articleId: int("articleId").notNull().references(() => articles.id),
  userId: int("userId").notNull().references(() => users.id),
  body: text("body").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "deleted"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").references(() => users.id),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  entityId: int("entityId"),
  before: json("before"),
  after: json("after"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 160 }).notNull().unique(),
  value: text("value"),
  updatedBy: int("updatedBy").references(() => users.id),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
