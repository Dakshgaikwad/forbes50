const fs = require('fs');
const content = fs.readFileSync('server/_core/index.ts', 'utf8');
const lines = content.split('\n');
const start = lines.findIndex(l => l.includes('app.get("/sitemap.xml"'));
console.log(lines.slice(start, start + 30).join('\n'));
