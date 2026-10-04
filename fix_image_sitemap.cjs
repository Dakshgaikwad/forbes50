const fs = require('fs');
let code = fs.readFileSync('server/_core/index.ts', 'utf8');

const sitemapHeader = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`;

code = code.replace(
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  sitemapHeader
);

const oldMap = `...entities.articles.map(item => \`<url><loc>\${siteUrl}/article/\${item.slug}</loc>\${item.modifiedAt ? \`<lastmod>\${item.modifiedAt.toISOString().split('T')[0]}</lastmod>\` : ''}</url>\`)`;

const newMap = `...entities.articles.map(item => \`<url><loc>\${siteUrl}/article/\${item.slug}</loc>\${item.modifiedAt ? \`<lastmod>\${item.modifiedAt.toISOString().split('T')[0]}</lastmod>\` : ''}\${item.slug.includes('daksh') ? \`<image:image><image:loc>\${siteUrl}/daksh-sagar-gaikwad-cover.jpg</image:loc></image:image>\` : ''}</url>\`)`;

code = code.replace(oldMap, newMap);

fs.writeFileSync('server/_core/index.ts', code, 'utf8');
console.log('Image Sitemap support added');
