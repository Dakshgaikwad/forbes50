const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Home.tsx', 'utf8');

const t = `      {['Money', 'Markets', 'Business', 'Innovation', 'Leadership', 'Lifestyle'].map(catName => {
        // Support fallback fuzzy matching for category
        const catKey = Object.keys(groupedStories).find(k => k.toLowerCase().includes(catName.toLowerCase()));
        const stories = catKey ? groupedStories[catKey] : [];
        if (stories.length === 0) return null;
        const [catFeatured, ...catSupport] = stories;
        return (
          <EditorialSection
            key={catName}
            title={catKey || catName}
            eyebrow={\`\${catKey || catName} stories\`}
            intro={\`The latest reporting and analysis in \${catKey || catName}.\`}
            featured={catFeatured}
            support={catSupport.slice(0, 3)}
          />
        );
      })}`;

const r = `      {(() => {
        const renderedCats = new Set<string>();
        return ['Money', 'Markets', 'Business', 'Innovation', 'Leadership', 'Lifestyle'].map(catName => {
          const catKey = Object.keys(groupedStories).find(k => k.toLowerCase().includes(catName.toLowerCase()));
          if (!catKey || renderedCats.has(catKey)) return null;
          renderedCats.add(catKey);
          const stories = groupedStories[catKey];
          if (stories.length === 0) return null;
          const [catFeatured, ...catSupport] = stories;
          return (
            <EditorialSection
              key={catName}
              title={catKey}
              eyebrow={\`\${catKey} stories\`}
              intro={\`The latest reporting and analysis in \${catKey}.\`}
              featured={catFeatured}
              support={catSupport.slice(0, 3)}
            />
          );
        });
      })()}`;

code = code.replace(t, r);
fs.writeFileSync('client/src/pages/Home.tsx', code, 'utf8');
