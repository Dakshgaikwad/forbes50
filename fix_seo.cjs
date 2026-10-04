const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

const hook = `import { useEffect } from 'react';
function useSEO({ title, description, url, image, jsonLd }) {
  useEffect(() => {
    document.title = title;
    
    const setMeta = (name, content, attribute = 'name') => {
      if (!content) return;
      let el = document.querySelector(\`meta[\${attribute}="\${name}"]\`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', description);
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', url, 'property');
    setMeta('og:image', image, 'property');
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setMeta('twitter:image', image);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    if (jsonLd) {
      let script = document.getElementById('seo-jsonld');
      if (!script) {
        script = document.createElement('script');
        script.id = 'seo-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    }
  }, [title, description, url, image, jsonLd]);
}
`;

// Prepend the hook
if (!code.includes('function useSEO(')) {
  code = code.replace(/import { useRoute, Link } from "wouter";/, 'import { useRoute, Link } from "wouter";\n' + hook);
}

// Add useSEO inside ArticlePage
const articlePageSeo = `
  const siteUrl = "https://www.forbes50.com";
  const articleUrl = \`\${siteUrl}/article/\${story.slug}\`;
  
  useSEO({
    title: story.title,
    description: story.summary,
    url: articleUrl,
    image: story.image ? (story.image.startsWith('http') ? story.image : siteUrl + story.image) : '',
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": articleUrl
      },
      "headline": story.title,
      "image": story.image ? [story.image.startsWith('http') ? story.image : siteUrl + story.image] : [],
      "datePublished": article.article.publishAt?.toISOString(),
      "dateModified": article.article.modifiedAt?.toISOString() || article.article.publishAt?.toISOString(),
      "author": {
        "@type": "Person",
        "name": story.author
      },
      "publisher": {
        "@type": "Organization",
        "name": "forbes50.com",
        "logo": {
          "@type": "ImageObject",
          "url": \`\${siteUrl}/logo.png\`
        }
      }
    }
  });
`;

code = code.replace(
  'const relatedStories = (latestQuery.data ?? []).map(mapEditorialStory).filter(item => item.id !== story.id).slice(0, 3);',
  'const relatedStories = (latestQuery.data ?? []).map(mapEditorialStory).filter(item => item.id !== story.id).slice(0, 3);\n' + articlePageSeo
);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('SEO hook added');
