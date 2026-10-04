const fs = require('fs');
let code = fs.readFileSync('server/routers.ts', 'utf8');

// replace the mutation to just audit, no cleaning
const auditProcedure = `mojibakeAudit: publicProcedure.query(async () => {
      const dbObj = await db.getDb();
      const allArticles = await dbObj.select().from(db.articles);
      let fffdCount = 0;
      let mojibakeCount = 0;
      let bodies = 0;
      
      for (const article of allArticles) {
        if (article.body) bodies++;
        if (article.body && article.body.includes('\uFFFD')) {
          fffdCount++;
        }
        if (article.body && (article.body.includes('Ã') || article.body.includes('’') || article.body.includes('�'))) {
          mojibakeCount++;
        }
      }
      return { total: allArticles.length, bodies, fffdCount, mojibakeCount };
    }),`;

code = code.replace(/mojibakeAudit: adminProcedure\.mutation\([\s\S]*?cleaned \};\n    \}\),/, auditProcedure);

fs.writeFileSync('server/routers.ts', code, 'utf8');
console.log('Updated mojibakeAudit to TRPC');
