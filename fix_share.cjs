const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

const shareReplacement = `<aside className="article-share">
            <a
              href={\`https://wa.me/?text=\${encodeURIComponent(story.title + ' ' + articleUrl)}\`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on WhatsApp"
              className="share-button"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Z" /><path d="M14 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Z" /><path d="M9.5 13.5c1.5 1 3.5 1 5 0" /></svg>
            </a>
            <a
              href={\`https://twitter.com/intent/tweet?url=\${encodeURIComponent(articleUrl)}&text=\${encodeURIComponent(story.title)}\`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on X"
              className="share-button"
            >
              <Twitter size={18} />
            </a>
            <a
              href={\`https://www.linkedin.com/sharing/share-offsite/?url=\${encodeURIComponent(articleUrl)}\`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              className="share-button"
            >
              <Linkedin size={18} />
            </a>
            <button
              aria-label="Copy Link"
              className="share-button"
              onClick={() => {
                navigator.clipboard?.writeText(articleUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
            >
              <Share2 size={18} />
            </button>
            {copied && <span className="share-tooltip">Link copied</span>}
          </aside>`;

code = code.replace(/<aside className="article-share">[\s\S]*?<\/aside>/, shareReplacement);
fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('Share buttons updated');
