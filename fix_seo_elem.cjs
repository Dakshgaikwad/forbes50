const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');
if (!code.includes('{seoElement}')) {
  code = code.replace(/<ForbesShell>\s*<article className="article-page">/, '<ForbesShell>\n      {seoElement}\n      <article className="article-page">');
  fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
  console.log('Injected seoElement');
} else {
  console.log('Already injected');
}
