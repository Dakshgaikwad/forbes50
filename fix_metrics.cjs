const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

// Insert engagement metrics display near byline
const metricsHTML = `{((article.article as any).readCount || (article.article as any).shareCount) && (
              <div className="article-metrics" style={{ marginTop: 8, fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 12 }}>
                {!!(article.article as any).readCount && <span>{new Intl.NumberFormat('en-US', { notation: 'compact' }).format((article.article as any).readCount)} Reads</span>}
                {!!(article.article as any).shareCount && <span>{new Intl.NumberFormat('en-US', { notation: 'compact' }).format((article.article as any).shareCount)} Shares</span>}
              </div>
            )}`;

code = code.replace(
  '<StoryMeta author="" date={story.date} time={story.time} />\n            </div>',
  '<StoryMeta author="" date={story.date} time={story.time} />\n              ' + metricsHTML + '\n            </div>'
);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('Metrics logic added safely');
