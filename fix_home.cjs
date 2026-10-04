const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Home.tsx', 'utf8');

const t = `{Object.entries(groupedStories).map(([categoryName, categoryStories]) => {
        if (categoryStories.length < 1) return null;
        const [catFeatured, ...catSupport] = categoryStories;
        return (
          <EditorialSection
            key={categoryName}
            title={categoryName}
            eyebrow={\`\${categoryName} stories\`}
            intro={\`The latest reporting and analysis in \${categoryName}.\`}
            featured={catFeatured}
            support={catSupport.slice(0, 3)}
          />
        );
      })}

      <section className="finance-band section-rule-top">
        <div className="finance-band__intro">
          <p className="eyebrow">Finance &amp; markets</p>
          <h2>A clear view of the forces moving capital.</h2>
          <p>Market data will appear here when the authorized provider is configured.</p>
          <Link href="/finance" className="button button--dark">
            Explore finance <ArrowUpRight size={15} />
          </Link>
        </div>
        {/* Market snapshot requires a real data provider. Configure MARKET_DATA_API_KEY. */}
        <Image
          src={IMAGES.markets}
          alt="Global financial district"
          className="finance-band__image"
        />
      </section>`;

const r = `      {['Markets', 'Innovation', 'Leadership', 'Lifestyle'].map(catName => {
        const stories = groupedStories[catName] || groupedStories[catName.toLowerCase()] || [];
        if (stories.length === 0) return null;
        const [catFeatured, ...catSupport] = stories;
        return (
          <EditorialSection
            key={catName}
            title={catName}
            eyebrow={\`\${catName} stories\`}
            intro={\`The latest reporting and analysis in \${catName}.\`}
            featured={catFeatured}
            support={catSupport.slice(0, 3)}
          />
        );
      })}`;

code = code.split(t).join(r);
fs.writeFileSync('client/src/pages/Home.tsx', code, 'utf8');
