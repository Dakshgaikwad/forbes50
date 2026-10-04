const fs = require('fs');
let content = fs.readFileSync('server/editorialIngestion.ts', 'utf8');

const search =   const targets = bootstrap.map(item => {
    const title = normalizeTitle(item.title ?? "");
    const match = feedArticles.find(feed => {
      const officialTitle = normalizeTitle(feed.title ?? "");
      return officialTitle === title || (title.length > 30 && (officialTitle.includes(title) || title.includes(officialTitle)));
    });
    return { ...item, ...(match ?? {}), title: item.title, author: match?.author ?? item.author, dek: match?.dek ?? item.dek, category: match?.category ?? item.category, sourceId: match?.sourceId, sourceUrl: match?.sourceUrl, canonicalUrl: match?.canonicalUrl, heroImageUrl: match?.heroImageUrl, publishAt: match?.publishAt ?? item.publishedDate };
  });;

const replacement =   const matchedUrls = new Set<string>();
  const targets = bootstrap.map(item => {
    const title = normalizeTitle(item.title ?? "");
    const match = feedArticles.find(feed => {
      const officialTitle = normalizeTitle(feed.title ?? "");
      return officialTitle === title || (title.length > 30 && (officialTitle.includes(title) || title.includes(officialTitle)));
    });
    if (match && match.sourceUrl) matchedUrls.add(match.sourceUrl);
    return { ...item, ...(match ?? {}), title: item.title, author: match?.author ?? item.author, dek: match?.dek ?? item.dek, category: match?.category ?? item.category, sourceId: match?.sourceId, sourceUrl: match?.sourceUrl, canonicalUrl: match?.canonicalUrl, heroImageUrl: match?.heroImageUrl, publishAt: match?.publishAt ?? item.publishedDate };
  });
  
  const remainingFeed = feedArticles.filter(f => f.sourceUrl && !matchedUrls.has(f.sourceUrl));
  targets.push(...remainingFeed);;

content = content.replace(search, replacement);
fs.writeFileSync('server/editorialIngestion.ts', content, 'utf8');
