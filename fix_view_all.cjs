const fs = require('fs');
let code = fs.readFileSync('client/src/components/ForbesShell.tsx', 'utf8');
code = code.replace('<Link href="/">\n                  View all stories', '<Link href="/search">\n                  View all stories');
fs.writeFileSync('client/src/components/ForbesShell.tsx', code, 'utf8');
console.log('View all stories link updated to /search');
