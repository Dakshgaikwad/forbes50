const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Home.tsx', 'utf8');

const t = /\{Object\.entries\(groupedStories\)\.map[\s\S]*?className="finance-band__image"\s*\/>\s*<\/section>/;

const r = `      {['Money', 'Markets', 'Business', 'Innovation', 'Leadership', 'Lifestyle'].map(catName => {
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

code = code.replace(t, r);
fs.writeFileSync('client/src/pages/Home.tsx', code, 'utf8');
