const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

const t = `<div className="ranking-table-wrap">
          <div className="ranking-table-head">
            <span>Rank</span>
            <span>Name</span>
            <span>Company</span>
            <span>Role</span>
            <span>Category</span>
            <span>Metric</span>
          </div>
          {rankingMembers.map(member => (
            <Link
              href="/people/alex-morgan"
              className="ranking-row"
              key={member.rank}
            >
              <span className="ranking-row__rank">{member.rank}</span>
              <div className="ranking-row__person">
                <div className="ranking-portrait">
                  <img src={member.image} alt="" />
                </div>
                <strong>{member.name}</strong>
              </div>
              <span>{member.company}</span>
              <span>{member.role}</span>
              <span>{member.category}</span>
              <span className="ranking-metric">{member.metric}</span>
              <ArrowUpRight size={15} />
            </Link>
          ))}
        </div>`;

const r = `<div className="ranking-table-wrap" style={{ padding: '80px 0', textAlign: 'center', borderTop: '1px solid var(--line)' }}>
          <p style={{ color: 'var(--text-muted)' }}>The definitive ranking of the builders, operators and investors shaping the next chapter of the global economy.</p>
          <p style={{ marginTop: 8, fontStyle: 'italic' }}>Status: Not yet published</p>
        </div>`;

code = code.split(t).join(r);
fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
