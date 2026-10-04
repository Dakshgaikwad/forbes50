const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

// 1. Rename useSEO to SEO component
code = code.replace(
  'function useSEO({ title, description, url, image, jsonLd }: { title: string, description: string, url: string, image?: string, jsonLd?: any }) {',
  'function SEO({ title, description, url, image, jsonLd }: { title: string, description: string, url: string, image?: string, jsonLd?: any }) {'
);
code = code.replace(
  '  }, [title, description, url, image, jsonLd]);\n}',
  '  }, [title, description, url, image, jsonLd]);\n  return null;\n}'
);

// 2. Change the call inside ArticlePage from useSEO(...) to <SEO ... />
const oldCall = `  useSEO({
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
  });`;

const newCall = `  const seoElement = <SEO 
    title={story.title}
    description={story.summary}
    url={articleUrl}
    image={story.image ? (story.image.startsWith('http') ? story.image : siteUrl + story.image) : ''}
    jsonLd={{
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
    }}
  />;`;

code = code.replace(oldCall, newCall);

// 3. Inject seoElement into the return value of ArticlePage
code = code.replace(
  '<ForbesShell>\n      <article className="article-page">',
  '<ForbesShell>\n      {seoElement}\n      <article className="article-page">'
);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('Fixed useSEO -> SEO component');
