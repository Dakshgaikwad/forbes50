const fs = require('fs');
let content = fs.readFileSync('client/src/pages/Home.tsx', 'utf8');

// 1. Remove old trending
content = content.replace(/const trending = stories\.slice\(0, 5\)\.map[^\n]+;\n/, '');

// 2. Insert new trending right before latestFeature
content = content.replace(
  'const latestFeature = getUnusedStory();',
  `const trendingStories = [
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
  ].filter(Boolean);
  
  const trending = trendingStories.map((story, index) => ({ 
    number: String(index + 1).padStart(2, "0"), 
    title: story.title, 
    category: story.category, 
    time: story.time, 
    slug: story.slug 
  }));

  const latestFeature = getUnusedStory();`
);

// 3. Update the trending href to use item.slug
content = content.replace(
  /href=\{`\/article\/\$\{stories\.find[^}]+\}\`/g,
  'href={`/article/${item.slug}`'
);

fs.writeFileSync('client/src/pages/Home.tsx', content, 'utf8');
console.log('Deduplication fixed');
