const fs = require('fs');

// Update EditorialPages.tsx rendering
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');
code = code.replace(
  '{article.article.body ? article.article.body.split(/\\n{2,}/).map((paragraph, index) => <p className={index === 0 ? "article-lede" : undefined} key={`${article.article.id}-${index}`}>{paragraph}</p>) : <p className="article-lede">Article body is unavailable.</p>}',
  `{article.article.body ? article.article.body.split(/\\n{2,}/).map((paragraph, index) => {
              if (paragraph.startsWith('## ')) {
                return <h2 key={\`\${article.article.id}-\${index}\`}>{paragraph.replace(/^##\\s*/, '')}</h2>;
              }
              return <p className={index === 0 ? "article-lede" : undefined} key={\`\${article.article.id}-\${index}\`}>{paragraph}</p>;
            }) : <p className="article-lede">Article body is unavailable.</p>}`
);
fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('ArticlePage rendering updated');
