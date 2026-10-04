const fs = require('fs');
let code = fs.readFileSync('server/routers.ts', 'utf8');

code = code.replace(
  'const dbObj = await db.getDb();',
  'const dbObj = await db.getDb();\n      if (!dbObj) return { error: "No DB" };'
);

fs.writeFileSync('server/routers.ts', code, 'utf8');
console.log('Added null check for dbObj');
