const fs = require('fs');
let content = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

const newRanking = `export function RankingPage() {
  return (
    <ForbesShell>
      <div className="ranking-page container-wide">
        
        {/* Billionaires Section */}
        <div style={{ marginBottom: 80 }}>
          <div className="section-heading" style={{ marginBottom: 32 }}>
            <div>
              <p className="eyebrow">Real-Time Tracker</p>
              <h2>Today's Top Billionaires</h2>
            </div>
          </div>
          
          <div className="ranking-table-wrap" style={{ padding: '80px 0', textAlign: 'center', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', background: '#fafafa' }}>
            <p style={{ color: 'var(--text-muted)' }}>Authorized live billionaire data provider is not currently configured.</p>
            <p style={{ marginTop: 8, fontStyle: 'italic', fontSize: 13, color: '#888' }}>Please provide BILLIONAIRE_DATA_PROVIDER_API_KEY to activate dynamic sorting, pagination, and real-time net worth tracking.</p>
          </div>
        </div>

        {/* 50 Under 50 Section */}
        <div className="ranking-header section-rule-bottom">
          <div>
            <p className="eyebrow">FORBES50 lists</p>
            <h1>50 Under 50</h1>
            <p>
              The builders, operators and investors shaping the next chapter of
              the global economy.
            </p>
          </div>
          <div className="ranking-header__meta">
            <span>Edition</span>
            <strong>2026</strong>
            <span>Status</span>
            <strong>Not published</strong>
          </div>
        </div>
        <div className="ranking-intro">
          <p>Rankings will appear here when an authorized editorial list is published.</p>
          <Link href="/about" className="text-link">
            Read the methodology <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="ranking-table-wrap" style={{ padding: '80px 0', textAlign: 'center', borderTop: '1px solid var(--line)' }}>
          <p style={{ color: 'var(--text-muted)' }}>The definitive ranking of the builders, operators and investors shaping the next chapter of the global economy.</p>
          <p style={{ marginTop: 8, fontStyle: 'italic' }}>Status: Not yet published</p>
        </div>
      </div>
    </ForbesShell>
  );
}`;

content = content.replace(/export function RankingPage\(\) \{[\s\S]*?Status: Not yet published<\/p>\s*<\/div>\s*<\/div>\s*<\/ForbesShell>\s*\);\s*\}/, newRanking);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', content, 'utf8');
console.log('RankingPage updated');
