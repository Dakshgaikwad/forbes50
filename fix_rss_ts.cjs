const fs = require('fs');
let code = fs.readFileSync('server/_core/index.ts', 'utf8');

code = code.replace(/const published = await dbObj[\s\S]*?\.limit\(50\);/, 'const published = await db.listPublishedArticles();');

fs.writeFileSync('server/_core/index.ts', code, 'utf8');
console.log('Fixed RSS TS errors');
