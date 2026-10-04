const fs = require('fs');
let content = fs.readFileSync('server/editorialIngestion.ts', 'utf8');

const replacement = '    const matchedUrls = new Set<string>();\n    const targets = bootstrap.map(item => {\n      const title = normalizeTitle(item.title ?? "");\n      const match = feedArticles.find(feed => {\n        const officialTitle = normalizeTitle(feed.title ?? "");\n        return officialTitle === title || (title.length > 30 && (officialTitle.includes(title) || title.includes(officialTitle)));\n      });\n      if (match && match.sourceUrl) matchedUrls.add(match.sourceUrl);\n      return { ...item, ...(match ?? {}), title: item.title, author: match?.author ?? item.author, dek: match?.dek ?? item.dek, category: match?.category ?? item.category, sourceId: match?.sourceId, sourceUrl: match?.sourceUrl, canonicalUrl: match?.canonicalUrl, heroImageUrl: match?.heroImageUrl, publishAt: match?.publishAt ?? item.publishedDate };\n    });\n    const remainingFeed = feedArticles.filter(f => f.sourceUrl && !matchedUrls.has(f.sourceUrl));\n    targets.push(...remainingFeed);';

content = content.replace(/    const targets = bootstrap\.map[\s\S]*?\}\);/, replacement);
fs.writeFileSync('server/editorialIngestion.ts', content, 'utf8');
