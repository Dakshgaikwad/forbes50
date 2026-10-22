import * as db from "./db";
import { ENV } from "./_core/env";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function injectRouteMetadata(rawHtml: string, urlPath: string): Promise<string> {
  const siteUrl = (ENV.siteUrl || "https://www.forbes50.com").replace(/\/$/, "");
  const cleanPath = urlPath.split("?")[0].split("#")[0];

  // Match /article/:slug
  const articleMatch = cleanPath.match(/^\/article\/([^/]+)$/);
  if (articleMatch) {
    const slug = articleMatch[1];
    let article: any = null;
    let media: any = null;
    let author: any = null;

    try {
      const result = await db.getPublishedArticleBySlug(slug);
      if (result && result.article) {
        article = result.article;
        media = result.heroMedia;
        author = result.author;
      }
    } catch (err) {
      console.error("[metaInjector] DB lookup failed for article:", slug, err);
    }

    // High-priority fallback for Daksh cover feature article
    if (!article && slug === "the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage") {
      article = {
        title: "The Next Generation: Daksh Sagar Gaikwad — From Classrooms to a Global Stage",
        dek: "How a young Indian builder is turning ideas in AI, electronics and innovation into real-world impact.",
        subtitle: null,
        publishAt: new Date("2026-10-04T00:00:00Z"),
        modifiedAt: new Date("2026-10-04T00:00:00Z"),
      };
      author = { name: "Forbes50 Editorial" };
    }

    if (article) {
      const title = `${article.title} — FORBES50`;
      const description = article.dek || article.subtitle || "Independent reporting on the companies, people and ideas shaping the global economy.";
      const canonicalUrl = `${siteUrl}/article/${slug}`;

      let imageUrl = `${siteUrl}/favicon.jpg`;
      let imageWidth = 1200;
      let imageHeight = 630;
      let imageType = "image/jpeg";
      let imageAlt = article.title;

      // Custom resolution for Daksh feature article or general hero media
      if (slug === "the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage") {
        imageUrl = `${siteUrl}/media/daksh-sagar-gaikwad-the-next-generation-october-2026.jpg`;
        imageWidth = 1094;
        imageHeight = 1438;
        imageType = "image/jpeg";
        imageAlt = "Daksh Sagar Gaikwad — The Next Generation, October 2026 FORBES50 special profile cover";
      } else if (media && media.url) {
        imageUrl = media.url.startsWith("http") ? media.url : `${siteUrl}${media.url}`;
        if (media.width) imageWidth = media.width;
        if (media.height) imageHeight = media.height;
        if (media.altText) imageAlt = media.altText;
      }

      const tags = [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeHtml(description)}" />`,
        `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
        `<meta property="og:type" content="article" />`,
        `<meta property="og:site_name" content="FORBES50" />`,
        `<meta property="og:title" content="${escapeHtml(title)}" />`,
        `<meta property="og:description" content="${escapeHtml(description)}" />`,
        `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
        `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
        `<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />`,
        `<meta property="og:image:width" content="${imageWidth}" />`,
        `<meta property="og:image:height" content="${imageHeight}" />`,
        `<meta property="og:image:type" content="${escapeHtml(imageType)}" />`,
        `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:site" content="@forbes50" />`,
        `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
        `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
        `<meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`,
        ...(article.publishAt ? [`<meta property="article:published_time" content="${escapeHtml(new Date(article.publishAt).toISOString())}" />`] : []),
        ...(article.modifiedAt ? [`<meta property="article:modified_time" content="${escapeHtml(new Date(article.modifiedAt).toISOString())}" />`] : []),
        ...(author?.name ? [`<meta property="article:author" content="${escapeHtml(author.name)}" />`] : [])
      ].join("\n    ");

      return replaceHeadMeta(rawHtml, tags);
    }
  }

  // Match /people/:slug
  const peopleMatch = cleanPath.match(/^\/people\/([^/]+)$/);
  if (peopleMatch) {
    const slug = peopleMatch[1];
    if (slug === "daksh-sagar-gaikwad") {
      const title = "Daksh Sagar Gaikwad — Profile & Cover Story — FORBES50";
      const description = "Daksh Sagar Gaikwad: Student innovator, founder, and builder profiled by FORBES50.";
      const canonicalUrl = `${siteUrl}/people/daksh-sagar-gaikwad`;
      const imageUrl = `${siteUrl}/media/daksh-sagar-gaikwad-the-next-generation-october-2026.jpg`;
      const imageWidth = 1094;
      const imageHeight = 1438;
      const imageAlt = "Daksh Sagar Gaikwad — The Next Generation cover";

      const tags = [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeHtml(description)}" />`,
        `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
        `<meta property="og:type" content="profile" />`,
        `<meta property="og:site_name" content="FORBES50" />`,
        `<meta property="og:title" content="${escapeHtml(title)}" />`,
        `<meta property="og:description" content="${escapeHtml(description)}" />`,
        `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
        `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
        `<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />`,
        `<meta property="og:image:width" content="${imageWidth}" />`,
        `<meta property="og:image:height" content="${imageHeight}" />`,
        `<meta property="og:image:type" content="image/jpeg" />`,
        `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:site" content="@forbes50" />`,
        `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
        `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
        `<meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`
      ].join("\n    ");

      return replaceHeadMeta(rawHtml, tags);
    }
  }

  // Match homepage /
  if (cleanPath === "" || cleanPath === "/") {
    try {
      const latestArticles = await db.listPublishedArticles(1);
      if (latestArticles && latestArticles.length > 0) {
        const topItem = latestArticles[0];
        let heroUrl = topItem.heroMedia?.url;
        if (heroUrl) {
          if (heroUrl.includes("imageio.forbes.com")) {
            const cleanUrl = heroUrl.replace(/[?&]format=\w+/g, "").replace(/[?&]width=\d+/g, "");
            const sep = cleanUrl.includes("?") ? "&" : "?";
            const preloadTag = `    <link rel="preload" as="image" href="${cleanUrl}${sep}width=480&amp;format=webp" imagesrcset="${cleanUrl}${sep}width=360&amp;format=webp 360w, ${cleanUrl}${sep}width=480&amp;format=webp 480w, ${cleanUrl}${sep}width=720&amp;format=webp 720w, ${cleanUrl}${sep}width=960&amp;format=webp 960w" imagesizes="(max-width: 768px) 100vw, (max-width: 1100px) 700px, 800px" fetchpriority="high" />`;
            if (rawHtml.includes("</head>")) {
              return rawHtml.replace("</head>", `${preloadTag}\n  </head>`);
            }
          }
        }
      }
    } catch (err) {
      console.error("[metaInjector] Homepage lookup failed:", err);
    }
  }

  // Return rawHtml unmodified if not a special route
  return rawHtml;
}

function replaceHeadMeta(html: string, newTags: string): string {
  // Remove existing title, canonical, description, and Open Graph / Twitter tags
  let cleaned = html
    .replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, "")
    .replace(/<meta[^>]+name=["']description["'][^>]*>/gi, "")
    .replace(/<meta[^>]+property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta[^>]+name=["']twitter:[^"']+["'][^>]*>/gi, "")
    .replace(/<meta[^>]+property=["']article:[^"']+["'][^>]*>/gi, "");

  // Insert new tags right before </head> or after <head>
  if (cleaned.includes("</head>")) {
    return cleaned.replace("</head>", `    ${newTags}\n  </head>`);
  }
  return cleaned;
}
