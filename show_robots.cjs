const fs = require('fs');
const content = fs.readFileSync('server/_core/index.ts', 'utf8');
const lines = content.split('\n');
const startIndex = lines.findIndex(l => l.includes('app.get("/robots.txt"'));
console.log(lines.slice(startIndex, startIndex + 10).join('\n'));
