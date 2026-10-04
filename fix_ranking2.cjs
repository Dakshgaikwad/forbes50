const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

const regex = /<div className="ranking-table-wrap">[\s\S]*?<\/div>\s*<div className="ranking-note">/;

const r = `<div className="ranking-table-wrap" style={{ padding: '80px 0', textAlign: 'center', borderTop: '1px solid var(--line)' }}>
          <p style={{ color: 'var(--text-muted)' }}>The definitive ranking of the builders, operators and investors shaping the next chapter of the global economy.</p>
          <p style={{ marginTop: 8, fontStyle: 'italic' }}>Status: Not yet published</p>
        </div>
        <div className="ranking-note">`;

code = code.replace(regex, r);
fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
