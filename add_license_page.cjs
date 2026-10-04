const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

const licensePage = `

export function LicensePage() {
  return (
    <ForbesShell>
      <div className="container-narrow" style={{ padding: '80px 0 120px' }}>
        <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: 32, marginBottom: 48 }}>
          <p className="eyebrow">Legal</p>
          <h1 style={{ marginTop: 8 }}>Content License &amp; Permissions</h1>
          <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>Last updated: 2026</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>

          <section>
            <h2 style={{ marginBottom: 16 }}>1. Ownership</h2>
            <p>Unless otherwise stated, original articles, graphics, photographs, data compilations, design and software created specifically for forbes50.com are owned by or licensed to forbes50.com.</p>
            <p style={{ marginTop: 12 }}>All rights reserved.</p>
            <p style={{ marginTop: 12 }}>Third-party content, syndicated material, licensed material, trademarks and other materials remain subject to their respective rights holders and applicable licenses.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>2. What You May Do Without Asking</h2>
            <p>You may:</p>
            <ul style={{ marginTop: 12, paddingLeft: 20, lineHeight: 2 }}>
              <li>Read and share links to forbes50.com pages</li>
              <li>Quote short excerpts for commentary, criticism, news reporting or education, with clear attribution and a link to the original page</li>
              <li>Print or save a single copy for personal, non-commercial use</li>
            </ul>
            <p style={{ marginTop: 12, fontStyle: 'italic' }}>Nothing on this page grants rights to third-party content.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>3. What Requires Written Permission</h2>
            <p>Written permission is required for:</p>
            <ul style={{ marginTop: 12, paddingLeft: 20, lineHeight: 2 }}>
              <li>Republishing a full article or substantial portion</li>
              <li>Reusing original forbes50.com photographs</li>
              <li>Reusing original graphics or charts</li>
              <li>Commercial redistribution</li>
              <li>Syndication or inclusion in another product or service</li>
              <li>Bulk scraping or systematic extraction</li>
              <li>Using original forbes50.com content to train or test machine-learning or AI systems</li>
            </ul>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>4. Permissions Requests</h2>
            <p>Direct permission requests to:</p>
            <p style={{ marginTop: 12 }}><strong><a href="mailto:permissions@forbes50.com">permissions@forbes50.com</a></strong></p>
            <p style={{ marginTop: 12 }}>Requests should identify: the article or asset, intended use, where it will appear, duration, and whether the use is commercial or non-commercial.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>5. Credit</h2>
            <p>Where permission is granted, the preferred attribution format is:</p>
            <blockquote style={{ margin: '16px 0', paddingLeft: 20, borderLeft: '3px solid var(--line)', fontStyle: 'italic' }}>
              "Source: forbes50.com" followed by the relevant article URL.
            </blockquote>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>6. Third-Party Content</h2>
            <p>Some material displayed on forbes50.com may belong to third parties or may be used under separate licenses. Those materials are <strong>not</strong> automatically covered by this license. Users must obtain permission from the applicable rights holder where required.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>7. Trademarks</h2>
            <p>Names, logos and brand marks appearing on the site belong to their respective rights holders. The appearance of third-party marks does not by itself imply ownership, endorsement or affiliation.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>8. Copyright Complaints</h2>
            <p>To submit a copyright complaint, contact <a href="mailto:copyright@forbes50.com"><strong>copyright@forbes50.com</strong></a> with the following information:</p>
            <ul style={{ marginTop: 12, paddingLeft: 20, lineHeight: 2 }}>
              <li>Identification of the allegedly infringing work</li>
              <li>URL of the material</li>
              <li>Your contact details</li>
              <li>A statement of good-faith belief that the use is not authorised</li>
              <li>A statement that the information supplied is accurate</li>
            </ul>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>9. Informational Content</h2>
            <p>Content published on forbes50.com is provided for general informational purposes unless expressly stated otherwise. Nothing on this site constitutes investment, tax, legal or financial advice.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>10. Changes</h2>
            <p>forbes50.com may update this policy from time to time. The latest version will be published on this page.</p>
          </section>

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>11. Contact</h2>
            <p><strong>Content License &amp; Permissions</strong></p>
            <p style={{ marginTop: 8 }}>forbes50.com</p>
            <p><a href="mailto:permissions@forbes50.com">permissions@forbes50.com</a></p>
            <p><a href="mailto:copyright@forbes50.com">copyright@forbes50.com</a></p>
          </section>

        </div>
      </div>
    </ForbesShell>
  );
}
`;

fs.appendFileSync('client/src/pages/EditorialPages.tsx', licensePage, 'utf8');
console.log('LicensePage appended');
