import { integer, jsonb, pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["user", "editor", "admin"]);
export const articleContentTypeEnum = pgEnum("article_content_type", ["news", "analysis", "interview", "opinion", "profile", "ranking", "review", "sponsored", "partner", "press_release"]);
export const articleStatusEnum = pgEnum("article_status", ["draft", "review", "approved", "scheduled", "published", "archived"]);
export const articleBodyTypeEnum = pgEnum("article_body_type", ["full", "excerpt", "unavailable"]);
export const listStatusEnum = pgEnum("list_status", ["draft", "published", "archived"]);
export const newsletterStatusEnum = pgEnum("newsletter_status", ["subscribed", "unsubscribed", "pending"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["trialing", "active", "past_due", "canceled", "incomplete"]);
export const commentStatusEnum = pgEnum("comment_status", ["pending", "approved", "rejected", "deleted"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: userRoleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
  lastSignedIn: timestamp("lastSignedIn", { withTimezone: true }).defaultNow().notNull(),
});

export const authors = pgTable("authors", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  role: varchar("role", { length: 180 }),
  bio: text("bio"),
  photoUrl: text("photoUrl"),
  profileUrl: text("profileUrl"),
  socialLinks: jsonb("socialLinks"),
  email: varchar("email", { length: 320 }),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description"),
  sortOrder: integer("sortOrder").default(0).notNull(),
});

export const articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  title: varchar("title", { length: 300 }).notNull(),
  subtitle: text("subtitle"),
  dek: text("dek"),
  body: text("body"),
  bodyType: articleBodyTypeEnum("bodyType").default("unavailable").notNull(),
  contentType: articleContentTypeEnum("contentType").default("analysis").notNull(),
  status: articleStatusEnum("status").default("draft").notNull(),
  authorId: integer("authorId").references(() => authors.id),
  categoryId: integer("categoryId").references(() => categories.id),
  heroMediaId: integer("heroMediaId"),
  additionalImages: jsonb("additionalImages"),
  imageCaption: text("imageCaption"),
  imageCredit: varchar("imageCredit", { length: 300 }),
  sourceId: varchar("sourceId", { length: 220 }).unique(),
  sourceUrl: text("sourceUrl"),
  seoTitle: varchar("seoTitle", { length: 300 }),
  seoDescription: text("seoDescription"),
  canonicalUrl: text("canonicalUrl"),
  socialImageUrl: text("socialImageUrl"),
  publishAt: timestamp("publishAt", { withTimezone: true }),
  modifiedAt: timestamp("modifiedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
});

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
});

export const articleTags = pgTable("articleTags", {
  articleId: integer("articleId").notNull().references(() => articles.id),
  tagId: integer("tagId").notNull().references(() => tags.id),
});

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  filename: varchar("filename", { length: 255 }).notNull(),
  url: text("url").notNull(),
  fileKey: text("fileKey").notNull(),
  mimeType: varchar("mimeType", { length: 100 }).notNull(),
  width: integer("width"),
  height: integer("height"),
  fileSize: integer("fileSize"),
  altText: text("altText"),
  uploadedBy: integer("uploadedBy").references(() => users.id),
  uploadedAt: timestamp("uploadedAt", { withTimezone: true }).defaultNow().notNull(),
});

export const people = pgTable("people", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  title: varchar("title", { length: 180 }),
  companyId: integer("companyId"),
  portraitMediaId: integer("portraitMediaId"),
  bio: text("bio"),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  industry: varchar("industry", { length: 160 }),
  location: varchar("location", { length: 160 }),
  logoMediaId: integer("logoMediaId"),
  description: text("description"),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const lists = pgTable("lists", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 220 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  description: text("description"),
  year: integer("year"),
  categoryId: integer("categoryId").references(() => categories.id),
  methodology: text("methodology"),
  status: listStatusEnum("status").default("draft").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
});

export const listMembers = pgTable("listMembers", {
  id: serial("id").primaryKey(),
  listId: integer("listId").notNull().references(() => lists.id),
  personId: integer("personId").references(() => people.id),
  name: varchar("name", { length: 180 }).notNull(),
  company: varchar("company", { length: 180 }),
  role: varchar("role", { length: 180 }),
  rank: integer("rank").notNull(),
  category: varchar("category", { length: 120 }),
  description: text("description"),
  metric: varchar("metric", { length: 100 }),
  profileLink: text("profileLink"),
});

export const newsletters = pgTable("newsletters", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 180 }),
  status: newsletterStatusEnum("status").default("pending").notNull(),
  source: varchar("source", { length: 100 }),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  provider: varchar("provider", { length: 50 }),
  providerCustomerId: varchar("providerCustomerId", { length: 180 }),
  providerSubscriptionId: varchar("providerSubscriptionId", { length: 180 }),
  plan: varchar("plan", { length: 100 }).notNull(),
  status: subscriptionStatusEnum("status").default("incomplete").notNull(),
  currentPeriodEnd: timestamp("currentPeriodEnd", { withTimezone: true }),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const savedArticles = pgTable("savedArticles", {
  userId: integer("userId").notNull().references(() => users.id),
  articleId: integer("articleId").notNull().references(() => articles.id),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
});

export const homepageModules = pgTable("homepageModules", {
  id: serial("id").primaryKey(),
  moduleType: varchar("moduleType", { length: 80 }).notNull(),
  label: varchar("label", { length: 120 }),
  config: jsonb("config"),
  sortOrder: integer("sortOrder").default(0).notNull(),
  active: integer("active").default(1).notNull(),
  updatedBy: integer("updatedBy").references(() => users.id),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const ads = pgTable("ads", {
  id: serial("id").primaryKey(),
  slot: varchar("slot", { length: 80 }).notNull(),
  advertiser: varchar("advertiser", { length: 180 }),
  creativeUrl: text("creativeUrl"),
  clickUrl: text("clickUrl"),
  sponsoredLabel: varchar("sponsoredLabel", { length: 120 }).default("ADVERTISEMENT"),
  active: integer("active").default(0).notNull(),
  startsAt: timestamp("startsAt", { withTimezone: true }),
  endsAt: timestamp("endsAt", { withTimezone: true }),
});

export const analyticsEvents = pgTable("analyticsEvents", {
  id: serial("id").primaryKey(),
  eventType: varchar("eventType", { length: 80 }).notNull(),
  path: text("path"),
  articleId: integer("articleId").references(() => articles.id),
  categoryId: integer("categoryId").references(() => categories.id),
  userId: integer("userId").references(() => users.id),
  sessionId: varchar("sessionId", { length: 180 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  articleId: integer("articleId").notNull().references(() => articles.id),
  userId: integer("userId").notNull().references(() => users.id),
  body: text("body").notNull(),
  status: commentStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const auditLogs = pgTable("auditLogs", {
  id: serial("id").primaryKey(),
  actorId: integer("actorId").references(() => users.id),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  entityId: integer("entityId"),
  before: jsonb("before"),
  after: jsonb("after"),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 160 }).notNull().unique(),
  value: text("value"),
  updatedBy: integer("updatedBy").references(() => users.id),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()).notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
