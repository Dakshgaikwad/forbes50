const fs = require('fs');
let code = fs.readFileSync('server/_core/index.ts', 'utf8');

const rssEndpoint = `
  app.get("/rss.xml", async (_req, res) => {
    try {
      const siteUrl = ENV.siteUrl || "https://forbes50.com";
      const dbObj = await db.getDb();
      if (!dbObj) {
        return res.status(500).send("Database not configured");
      }
      
      const published = await dbObj
        .select({ article: db.articles, author: db.authors, category: db.categories })
        .from(db.articles)
        .leftJoin(db.authors, db.eq(db.articles.authorId, db.authors.id))
        .leftJoin(db.categories, db.eq(db.articles.categoryId, db.categories.id))
        .where(db.eq(db.articles.status, "published"))
        .orderBy(db.sql\`\${db.articles.publishAt} DESC NULLS LAST\`)
        .limit(50);

      let xml = \`<?xml version="1.0" encoding="UTF-8" ?>\\n<rss version="2.0">\\n<channel>\\n\`;
      xml += \`<title>FORBES50</title>\\n\`;
      xml += \`<link>\${siteUrl}</link>\\n\`;
      xml += \`<description>Independent reporting and sharp analysis for the people building what comes next.</description>\\n\`;
      
      for (const item of published) {
        xml += \`<item>\\n\`;
        xml += \`<title>\${item.article.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>\\n\`;
        xml += \`<link>\${siteUrl}/article/\${item.article.slug}</link>\\n\`;
        if (item.article.dek) xml += \`<description>\${item.article.dek.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</description>\\n\`;
        if (item.author) xml += \`<author>\${item.author.name}</author>\\n\`;
        if (item.category) xml += \`<category>\${item.category.name}</category>\\n\`;
        if (item.article.publishAt) xml += \`<pubDate>\${item.article.publishAt.toUTCString()}</pubDate>\\n\`;
        xml += \`</item>\\n\`;
      }
      
      xml += \`</channel>\\n</rss>\`;
      
      res.type("application/rss+xml").send(xml);
    } catch (e) {
      console.error("Error generating RSS", e);
      res.status(500).send("Error generating RSS");
    }
  });
`;

code = code.replace(
  'app.get("/robots.txt"',
  rssEndpoint + '\n  app.get("/robots.txt"'
);

fs.writeFileSync('server/_core/index.ts', code, 'utf8');
console.log('Added RSS endpoint');
