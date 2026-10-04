const fs = require('fs');
let code = fs.readFileSync('server/_core/index.ts', 'utf8');

const oldSitemap = `    const urls = [
      ...basePaths,
      ...entities.articles.map(item => \`article/\${item.slug}\`)
    ].map(path => \`<url><loc>\${siteUrl}/\${path}</loc></url>\`).join("");`;

const newSitemap = `    const urls = [
      ...basePaths.map(path => \`<url><loc>\${siteUrl}/\${path}</loc></url>\`),
      ...entities.articles.map(item => \`<url><loc>\${siteUrl}/article/\${item.slug}</loc>\${item.modifiedAt ? \`<lastmod>\${item.modifiedAt.toISOString().split('T')[0]}</lastmod>\` : ''}</url>\`)
    ].join("");`;

code = code.replace(oldSitemap, newSitemap);
fs.writeFileSync('server/_core/index.ts', code, 'utf8');
console.log('Sitemap fixed');
