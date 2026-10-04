const fs = require('fs');
let code = fs.readFileSync('client/src/components/ForbesShell.tsx', 'utf8');

// Try multiple variants of rss link line
const before = '<Link href="/rss">RSS feed</Link>';
const after = '<Link href="/license">Content License</Link>\n              <Link href="/rss">RSS feed</Link>';

if (code.includes(before)) {
  code = code.replace(before, after);
  fs.writeFileSync('client/src/components/ForbesShell.tsx', code, 'utf8');
  console.log('License link added');
} else {
  console.log('Pattern not found! Searching...');
  const idx = code.indexOf('/rss');
  console.log('rss idx:', idx, 'Context:', code.slice(Math.max(0,idx-50), idx+100));
}
