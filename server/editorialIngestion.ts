import * as db from "./db";
import { ENV } from "./_core/env";

type AuthorizedArticle = {
  sourceId: string;
  title: string;
  slug: string;
  subtitle?: string;
  dek?: string;
  body?: string;
  authorId?: number;
  categoryId?: number;
  heroMediaId?: number;
  imageCaption?: string;
  imageCredit?: string;
  sourceUrl?: string;
  publishAt?: string;
};

export async function ingestAuthorizedFeed() {
  if (!ENV.editorialFeedUrl) throw new Error("EDITORIAL_FEED_URL is not configured");
  const response = await fetch(ENV.editorialFeedUrl, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`Editorial feed returned HTTP ${response.status}`);
  const payload = await response.json() as { articles?: AuthorizedArticle[] } | AuthorizedArticle[];
  const incoming = Array.isArray(payload) ? payload : payload.articles ?? [];
  let created = 0;
  let skipped = 0;
  for (const article of incoming) {
    if (!article.sourceId || !article.title || !article.slug) continue;
    if (await db.getArticleBySourceId(article.sourceId)) {
      skipped += 1;
      continue;
    }
    await db.createArticle({ ...article, status: "draft", publishAt: article.publishAt ? new Date(article.publishAt) : undefined });
    created += 1;
  }
  return { created, skipped };
}