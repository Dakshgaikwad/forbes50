import { XMLParser } from "fast-xml-parser";
import * as db from "./db";
import { ENV } from "./_core/env";
import bootstrapManifest from "./data/forbes-homepage-bootstrap.json";

const AUTHORIZED_FEED = ENV.editorialFeedUrl || "";
const OFFICIAL_FORBES_FEEDS = AUTHORIZED_FEED ? [AUTHORIZED_FEED] : [
  "https://www.forbes.com/business/feed/",
  "https://www.forbes.com/technology/feed/",
  "https://www.forbes.com/finance/feed/",
  "https://www.forbes.com/innovation/feed/",
  "https://www.forbes.com/companies/feed/",
];

type FeedArticle = {
  sourceId?: string;
  sourceUrl?: string;
  canonicalUrl?: string;
  title?: string;
  dek?: string;
  body?: string;
  slug?: string;
  author?: string;
  authorUrl?: string;
  category?: string;
  tags?: string[];
  publishAt?: string;
  modifiedAt?: string;
  heroImageUrl?: string;
  additionalImageUrls?: string[];
  imageCaption?: string;
  imageCredit?: string;
  seoTitle?: string;
  seoDescription?: string;
  socialImageUrl?: string;
  published?: boolean;
  availableForSyndication?: boolean;
};

type IngestionResult = {
  bootstrapStories: number;
  imported: number;
  updated: number;
  skipped: number;
  failed: number;
  authors: number;
  images: number;
  errors: Array<{ sourceId?: string; message: string }>;
  storiesWithoutOfficialUrl: number;
  storiesWithoutOfficialImage: number;
  tattooExcluded: number;
};

const asArray = <T>(value: T | T[] | undefined): T[] => value === undefined ? [] : Array.isArray(value) ? value : [value];
const scalar = (value: unknown): string | undefined => {
  if (typeof value === "string") return value.trim() || undefined;
  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    return scalar(item["#text"] ?? item.__cdata ?? item["@_href"] ?? item["@_url"]);
  }
  return undefined;
};
const first = (...values: unknown[]) => values.map(scalar).find(Boolean);
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 220);
const text = scalar;
const parseDate = (value?: string) => value ? new Date(value) : undefined;
const parseBoolean = (value: unknown) => value === true || value === "true" || value === "1" || value === 1;
const normalizeTitle = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
const isTattooStory = (article: FeedArticle) => /\btattoo(?:s|ed|ing)?\b/i.test(`${article.title ?? ""} ${article.category ?? ""} ${(article.tags ?? []).join(" ")}`);

type BootstrapStory = FeedArticle & { section?: string; publishedDate?: string };

function readBootstrap(): BootstrapStory[] {
  return bootstrapManifest as BootstrapStory[];
}

function normalizeJson(payload: unknown): FeedArticle[] {
  const root = payload as Record<string, unknown>;
  const rawArticles = Array.isArray(payload) ? payload : (root.articles ?? root.items ?? root.entries ?? root.item);
  return asArray(rawArticles as Record<string, unknown>[]).map(item => ({
    sourceId: text(item.sourceId ?? item.id ?? item.guid),
    sourceUrl: text(item.sourceUrl ?? item.url ?? item.link),
    canonicalUrl: text(item.canonicalUrl ?? item.canonical),
    title: text(item.title),
    dek: text(item.dek ?? item.subtitle ?? item.subheadline ?? item.description),
    body: text(item.body ?? item.content ?? item.contentHtml),
    slug: text(item.slug),
    author: text(typeof item.author === "object" && item.author ? (item.author as Record<string, unknown>).name : item.author ?? item.byline),
    authorUrl: text(typeof item.author === "object" && item.author ? (item.author as Record<string, unknown>).url : item.authorUrl),
    category: text(typeof item.category === "object" && item.category ? (item.category as Record<string, unknown>).name : item.category),
    tags: asArray(item.tags as string[] | string | undefined).map(tag => typeof tag === "string" ? tag : String((tag as Record<string, unknown>).name ?? "")).filter(Boolean),
    publishAt: text(item.publishAt ?? item.publishedAt ?? item.pubDate),
    modifiedAt: text(item.modifiedAt ?? item.updatedAt),
    heroImageUrl: text(item.heroImageUrl ?? item.image ?? item.enclosure),
    additionalImageUrls: asArray(item.additionalImageUrls as string[] | undefined).filter((url): url is string => typeof url === "string"),
    imageCaption: text(item.imageCaption ?? item.caption),
    imageCredit: text(item.imageCredit ?? item.credit),
    seoTitle: text(item.seoTitle),
    seoDescription: text(item.seoDescription),
    socialImageUrl: text(item.socialImageUrl ?? item.ogImage),
    published: item.published === undefined ? undefined : parseBoolean(item.published),
    availableForSyndication: item.availableForSyndication === undefined ? undefined : parseBoolean(item.availableForSyndication),
  }));
}

function normalizeXml(payload: string): FeedArticle[] {
  const parsed = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", cdataPropName: "__cdata" }).parse(payload) as Record<string, any>;
  const items = parsed.rss?.channel?.item ?? parsed.feed?.entry ?? parsed.channel?.item ?? [];
  return asArray(items).map(item => {
    const link = typeof item.link === "object" ? item.link?.["@_href"] ?? item.link?.["#text"] : item.link;
    const enclosure = typeof item.enclosure === "object" ? item.enclosure?.["@_url"] : item.enclosure;
    const mediaContent = asArray(item["media:content"]).map(value => typeof value === "object" ? value?.["@_url"] : value).filter(Boolean);
    const categories = asArray(item.category).map(value => typeof value === "object" ? value?.["#text"] ?? value?.["@_term"] : value).filter((value): value is string => typeof value === "string");
    const publishedAt = item.pubDate ?? item.published;
    return normalizeJson([{
      id: first(item.guid, item.id), link, title: item.title, description: item.description ?? item.summary,
      content: item["content:encoded"] ?? item.content, author: item.author ?? item["dc:creator"], category: categories[0], tags: categories,
      pubDate: publishedAt, updatedAt: item.updated, enclosure: enclosure ?? mediaContent[0], additionalImageUrls: mediaContent.slice(1),
      published: Boolean(publishedAt), availableForSyndication: item.availableForSyndication,
    }])[0] ?? {};
  });
}

function feedUrls() {
  const configured = [ENV.editorialFeedUrls, ENV.editorialFeedUrl].flatMap(value => value.split(",")).map(value => value.trim()).filter(Boolean);
  return Array.from(new Set(configured.length ? configured : OFFICIAL_FORBES_FEEDS));
}

async function readFeed(url: string): Promise<FeedArticle[]> {
  const response = await fetch(url, { headers: { accept: "application/json, application/rss+xml, application/xml, text/xml" } });
  if (!response.ok) throw new Error(`Editorial feed returned HTTP ${response.status}`);
  const buffer = await response.arrayBuffer();
  const body = new TextDecoder("utf-8").decode(buffer);
  const contentType = response.headers.get("content-type") ?? "";
  return contentType.includes("xml") || body.trim().startsWith("<") ? normalizeXml(body) : normalizeJson(JSON.parse(body));
}

export async function ingestAuthorizedFeed(): Promise<IngestionResult> {
  const result: IngestionResult = { bootstrapStories: 0, imported: 0, updated: 0, skipped: 0, failed: 0, authors: 0, images: 0, errors: [], storiesWithoutOfficialUrl: 0, storiesWithoutOfficialImage: 0, tattooExcluded: 0 };
  const bootstrap = readBootstrap();
  result.bootstrapStories = bootstrap.length;
  const feedArticles: FeedArticle[] = [];
  for (const url of feedUrls()) {
    let incoming: FeedArticle[];
    try {
      incoming = await readFeed(url);
    } catch (error) {
      result.failed += 1;
      result.errors.push({ message: error instanceof Error ? error.message : "Official Forbes feed could not be read" });
      continue;
    }
    feedArticles.push(...incoming);
  }
    const matchedUrls = new Set<string>();
    const targets = bootstrap.map(item => {
      const title = normalizeTitle(item.title ?? String());
      const match = feedArticles.find(feed => {
        const officialTitle = normalizeTitle(feed.title ?? String());
        return officialTitle === title || (title.length > 30 && (officialTitle.includes(title) || title.includes(officialTitle)));
      });
      if (match && match.sourceUrl) matchedUrls.add(match.sourceUrl);
      return { ...item, ...(match ?? {}), title: item.title, author: match?.author ?? item.author, dek: match?.dek ?? item.dek, category: match?.category ?? item.category, sourceId: match?.sourceId, sourceUrl: match?.sourceUrl, canonicalUrl: match?.canonicalUrl, heroImageUrl: match?.heroImageUrl ?? item.heroImageUrl, publishAt: match?.publishAt ?? item.publishedDate };
    });
    const remainingFeed = feedArticles.filter(f => f.sourceUrl && !matchedUrls.has(f.sourceUrl));
    targets.push(...(remainingFeed as any[]));
  for (const article of targets) {
      try {
        if (isTattooStory(article)) {
          result.tattooExcluded += 1;
          result.skipped += 1;
          continue;
        }
        if (!article.sourceUrl && !article.canonicalUrl) result.storiesWithoutOfficialUrl += 1;
        if (!article.heroImageUrl) result.storiesWithoutOfficialImage += 1;
        const actualSourceId = article.sourceId || slugify(article.title || ""); const isPublished = article.published || article.availableForSyndication || true; if (!actualSourceId || !article.title) {
          result.skipped += 1;
          continue;
        }
        const slug = article.slug ?? slugify(article.title);
        if (!slug) { result.skipped += 1; continue; }
        const existing = await db.getArticleBySourceId(actualSourceId);
        const author = article.author ? await db.upsertAuthor({ name: article.author, slug: slugify(article.author), profileUrl: article.authorUrl }) : undefined;
        if (author?.created) result.authors += 1;
        const categoryId = article.category ? await db.upsertCategory({ name: article.category, slug: slugify(article.category) }) : undefined;
        const tagIds = await Promise.all((article.tags ?? []).map(tag => db.upsertTag({ name: tag, slug: slugify(tag) })));
        const heroMedia = article.heroImageUrl ? await db.upsertExternalMedia({ url: article.heroImageUrl, credit: article.imageCredit }) : undefined;
        if (heroMedia?.created) result.images += 1;
        const values = {
          sourceId: actualSourceId,
          sourceUrl: article.sourceUrl ?? article.canonicalUrl,
          slug,
          title: article.title,
          dek: article.dek,
          body: article.body,
          bodyType: article.body ? "full" as const : article.dek ? "excerpt" as const : "unavailable" as const,
          authorId: author?.id,
          categoryId,
          heroMediaId: heroMedia?.id,
          additionalImages: article.additionalImageUrls,
          imageCaption: article.imageCaption,
          imageCredit: article.imageCredit,
          seoTitle: article.seoTitle,
          seoDescription: article.seoDescription,
          canonicalUrl: article.canonicalUrl,
          socialImageUrl: article.socialImageUrl,
          publishAt: parseDate(article.publishAt),
          modifiedAt: parseDate(article.modifiedAt) ?? parseDate(article.publishAt),
          status: isPublished ? "published" as const : "draft" as const,
        };
        const articleId = existing ? await db.updateArticleBySourceId(actualSourceId, values) : await db.createArticle(values);
        if (!articleId) throw new Error("Article write did not return an id");
        await db.replaceArticleTags(articleId, tagIds.filter((id): id is number => typeof id === "number"));
        existing ? result.updated += 1 : result.imported += 1;
      } catch (error) {
        result.failed += 1;
        result.errors.push({ sourceId: article.sourceId || "", message: error instanceof Error ? error.message : "Unknown ingestion error" });
      }
  }
  return result;
}
