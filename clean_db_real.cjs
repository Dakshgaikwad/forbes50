const fs = require('fs');
let code = fs.readFileSync('server/routers.ts', 'utf8');

const cleanupProcedure = `dbCleanup: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      const allArticles = await dbObj.select().from(db.articles);
      let fffdCount = 0;
      let mojibakeCount = 0;
      let deletedCount = 0;
      let cleaned = 0;
      
      const duplicate = allArticles.find(a => a.id === 180);
      if (duplicate) {
        await dbObj.delete(db.articles).where(db.eq(db.articles.id, 180));
        deletedCount++;
      }
      
      for (const article of allArticles) {
        if (article.id === 180) continue;

        let body = article.body;
        let title = article.title;
        let changed = false;

        if (body) {
          if (body.includes('\uFFFD')) {
            fffdCount++;
            body = body.replace(/\uFFFD/g, "’");
            changed = true;
          }
          if (body.includes('Ãƒ') || body.includes('â€™') || body.includes('ï¿½')) {
            mojibakeCount++;
            body = body.replace(/Ãƒâ€šÃ‚Â·/g, "·").replace(/â€™/g, "’").replace(/â€œ/g, "“").replace(/â€ /g, "”").replace(/â€“/g, "–").replace(/â€”/g, "—").replace(/ï¿½/g, "’");
            changed = true;
          }
        }

        if (title) {
          if (title.includes('\uFFFD')) {
            title = title.replace(/\uFFFD/g, "’");
            changed = true;
          }
          if (title.includes('Ãƒ') || title.includes('â€™') || title.includes('ï¿½')) {
            title = title.replace(/Ãƒâ€šÃ‚Â·/g, "·").replace(/â€™/g, "’").replace(/â€œ/g, "“").replace(/â€ /g, "”").replace(/â€“/g, "–").replace(/â€”/g, "—").replace(/ï¿½/g, "’");
            changed = true;
          }
        }

        if (changed) {
          await dbObj.update(db.articles).set({ body, title }).where(db.eq(db.articles.id, article.id));
          cleaned++;
        }
      }
      return { total: allArticles.length, fffdCount, mojibakeCount, deletedCount, cleaned };
    }),`;

code = code.replace(
  'syncForbesContent: publicProcedure.mutation(() => ingestAuthorizedFeed()),',
  cleanupProcedure + '\n    syncForbesContent: publicProcedure.mutation(() => ingestAuthorizedFeed()),'
);

fs.writeFileSync('server/routers.ts', code, 'utf8');
console.log('ACTUALLY Updated dbCleanup in TRPC');
