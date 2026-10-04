const fs = require('fs');
let css = fs.readFileSync('client/src/index.css', 'utf8');
css = css.replace('.article-share button {', '.article-share button, .article-share .share-button {');
fs.writeFileSync('client/src/index.css', css, 'utf8');
console.log('Share CSS updated');
