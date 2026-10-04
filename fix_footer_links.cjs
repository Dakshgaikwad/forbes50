const fs = require('fs');
let code = fs.readFileSync('client/src/components/ForbesShell.tsx', 'utf8');

code = code.replace('<Link href="/admin">Editorial CMS</Link>', '<Link href="/editorial-cms">Editorial CMS</Link>');
code = code.replace('<Link href="/license">Content License</Link>', '<Link href="/content-license">Content License</Link>');
code = code.replace('<Link href="/rss">RSS feed</Link>', '<a href="/rss.xml">RSS feed</a>');

fs.writeFileSync('client/src/components/ForbesShell.tsx', code, 'utf8');
console.log('Footer links updated');
