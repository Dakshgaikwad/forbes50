const fs = require('fs');

// 1. Fix Home.tsx
let home = fs.readFileSync('client/src/pages/Home.tsx', 'utf8');
home = home.replace(/const trending = stories\.slice\(0, 5\)\.map[^\n]+;\n/g, ''); // Fix the regex! Actually, let's use a simpler replace!
home = home.replace('const trending = stories.slice(0, 5).map((story, index) => ({ number: String(index + 1).padStart(2, "0"), title: story.title, category: story.category, time: story.time }));', '');

home = home.replace(
  'const trending = trendingStories.map((story, index) => ({',
  `const trending = trendingStories.map((story, index) => ({`
);
home = home.replace(/story\.title/g, 'story?.title');
home = home.replace(/story\.category/g, 'story?.category');
home = home.replace(/story\.time/g, 'story?.time');
home = home.replace(/story\.slug/g, 'story?.slug');

fs.writeFileSync('client/src/pages/Home.tsx', home, 'utf8');

// 2. Fix EditorialPages.tsx
let edit = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');
edit = edit.replace('function useSEO({ title, description, url, image, jsonLd }) {', 'function useSEO({ title, description, url, image, jsonLd }: { title: string, description: string, url: string, image?: string, jsonLd?: any }) {');
edit = edit.replace('const setMeta = (name, content, attribute = \'name\') => {', 'const setMeta = (name: string, content: string, attribute = \'name\') => {');
edit = edit.replace('let script = document.getElementById(\'seo-jsonld\');', 'let script = document.getElementById(\'seo-jsonld\') as HTMLScriptElement | null;');
edit = edit.replace('script = document.createElement(\'script\');', 'script = document.createElement(\'script\') as HTMLScriptElement;');
fs.writeFileSync('client/src/pages/EditorialPages.tsx', edit, 'utf8');

console.log('Fixed TS Errors');
