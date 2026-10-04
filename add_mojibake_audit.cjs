const fs = require('fs');
let code = fs.readFileSync('server/routers.ts', 'utf8');

const auditProcedure = `mojibakeAudit: adminProcedure.mutation(async () => {
      const dbObj = await db.getDb();
      const allArticles = await dbObj.select().from(db.articles);
      let fffdCount = 0;
      let cleaned = 0;
      
      for (const article of allArticles) {
        if (article.body && article.body.includes('\uFFFD')) {
          fffdCount++;
          const newBody = article.body.replace(/\uFFFD/g, "'");
          await dbObj.update(db.articles).set({ body: newBody }).where(db.eq(db.articles.id, article.id));
          cleaned++;
        }
        if (article.title && article.title.includes('\uFFFD')) {
          const newTitle = article.title.replace(/\uFFFD/g, "'");
          await dbObj.update(db.articles).set({ title: newTitle }).where(db.eq(db.articles.id, article.id));
        }
      }
      return { total: allArticles.length, fffdCount, cleaned };
    }),`;

code = code.replace(
  'syncForbesContent: adminProcedure.mutation(async () => {',
  auditProcedure + '\n    syncForbesContent: adminProcedure.mutation(async () => {'
);

fs.writeFileSync('server/routers.ts', code, 'utf8');
console.log('Added mojibakeAudit to TRPC');
