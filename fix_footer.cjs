const fs = require('fs');
let code = fs.readFileSync('client/src/components/ForbesShell.tsx', 'utf8');

// Add license link to footer legal section
code = code.replace(
  '<Link href="/rss">RSS feed</Link>\n            </div>',
  '<Link href="/license">Content License</Link>\n              <Link href="/rss">RSS feed</Link>\n            </div>'
);

// Also update footer copyright line
code = code.replace(
  '&copy; 2026 FORBES50 Media Group.',
  '\u00a9 2026 forbes50.com. All rights reserved.'
);

fs.writeFileSync('client/src/components/ForbesShell.tsx', code, 'utf8');
console.log('Footer updated');
