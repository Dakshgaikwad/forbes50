import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  Facebook,
  Linkedin,
  Mail,
  Printer,
  Share2,
  Twitter,
  UserRound,
} from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { useEffect } from 'react';
function SEO({ title, description, url, image, imageWidth, imageHeight, imageAlt, jsonLd, extraJsonLd }: { title: string, description: string, url: string, image?: string, imageWidth?: number, imageHeight?: number, imageAlt?: string, jsonLd?: any, extraJsonLd?: any }) {
  useEffect(() => {
    document.title = title;
    
    const setMeta = (name: string, content: string | undefined, attribute = 'name') => {
      if (!content) return;
      let el = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', description);
    setMeta('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    setMeta('og:title', title, 'property');
    setMeta('og:description', description, 'property');
    setMeta('og:url', url, 'property');
      setMeta('og:type', 'article', 'property');
    setMeta('og:image', image, 'property');
    setMeta('og:image:secure_url', image, 'property');
    if (imageWidth) setMeta('og:image:width', String(imageWidth), 'property');
    if (imageHeight) setMeta('og:image:height', String(imageHeight), 'property');
    if (imageAlt) setMeta('og:image:alt', imageAlt, 'property');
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
      let script = document.getElementById('seo-jsonld') as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script') as HTMLScriptElement;
        script.id = 'seo-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    }

    if (extraJsonLd) {
      let script2 = document.getElementById('seo-jsonld-extra') as HTMLScriptElement | null;
      if (!script2) {
        script2 = document.createElement('script') as HTMLScriptElement;
        script2.id = 'seo-jsonld-extra';
        script2.type = 'application/ld+json';
        document.head.appendChild(script2);
      }
      script2.textContent = JSON.stringify(extraJsonLd);
    }
  }, [title, description, url, image, jsonLd, extraJsonLd]);
  return null;
}

import ForbesShell from "@/components/ForbesShell";
import { IMAGES, rankingMembers } from "@/lib/content";
import { trpc } from "@/lib/trpc";

function StoryMeta({
  author,
  date,
  time,
}: {
  author: string;
  date: string;
  time: string;
}) {
  return (
    <div className="story-meta">
      <span>{author}</span>
      <span>·</span>
      <span>{date}</span>
      <span>·</span>
      <span>{time}</span>
    </div>
  );
}
function getResponsiveImageProps(src: string | null | undefined, targetWidth?: number | string) {
  if (!src) return { src: "", srcSet: undefined, sizes: undefined };

  if (src.includes("imageio.forbes.com")) {
    const cleanUrl = src.replace(/[?&]format=\w+/g, "").replace(/[?&]width=\d+/g, "");
    const separator = cleanUrl.includes("?") ? "&" : "?";
    
    const srcSet = [
      `${cleanUrl}${separator}width=360&format=webp 360w`,
      `${cleanUrl}${separator}width=480&format=webp 480w`,
      `${cleanUrl}${separator}width=720&format=webp 720w`,
      `${cleanUrl}${separator}width=960&format=webp 960w`,
      `${cleanUrl}${separator}width=1200&format=webp 1200w`
    ].join(", ");

    const defaultWidth = typeof targetWidth === "number" ? targetWidth : 800;
    const optimalSrc = `${cleanUrl}${separator}width=${defaultWidth}&format=webp`;

    return {
      src: optimalSrc,
      srcSet,
      sizes: "(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 900px"
    };
  }

  return { src, srcSet: undefined, sizes: undefined };
}

function Image({
  src,
  alt,
  className = "",
  loading = "lazy",
  decoding = "async",
  width,
  height,
  sizes: customSizes,
  ...props
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  sizes?: string;
} & React.ImgHTMLAttributes<HTMLImageElement>) {
  if (!src) {
    return (
      <div className={`image-frame ${className}`} style={{ background: 'var(--line)' }}></div>
    );
  }

  const { src: optimizedSrc, srcSet, sizes: defaultSizes } = getResponsiveImageProps(src, width);

  return (
    <div className={`image-frame ${className}`}>
      <img
        src={optimizedSrc}
        srcSet={srcSet}
        sizes={customSizes || defaultSizes}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        {...props}
      />
    </div>
  );
}

type EditorialStory = { id: string; slug: string; category: string; title: string; summary: string; author: string; date: string; time: string; image: string };
function mapEditorialStory(item: { article: { id: number; slug: string; title: string; dek: string | null; subtitle: string | null; publishAt: Date | null }; author: { name: string } | null; category: { name: string } | null; heroMedia: { url: string } | null }): EditorialStory {
  return { id: String(item.article.id), slug: item.article.slug, category: item.category?.name ?? "News", title: item.article.title, summary: item.article.dek ?? item.article.subtitle ?? "", author: item.author?.name ?? "Forbes50 newsroom", date: item.article.publishAt?.toLocaleDateString("en-US", { dateStyle: "long" }) ?? "", time: "", image: item.heroMedia?.url ? (item.heroMedia.url.startsWith('http') ? item.heroMedia.url : "https://www.forbes50.com" + item.heroMedia.url) : "" };
}

export function ArticlePage() {
  const [, params] = useRoute<{ slug: string }>("/article/:slug");
  const articleQuery = trpc.editorial.bySlug.useQuery(
    { slug: params?.slug ? decodeURIComponent(params.slug) : "" },
    { enabled: Boolean(params?.slug) }
  );
  const latestQuery = trpc.editorial.latest.useQuery();
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const article = articleQuery.data;
  if (articleQuery.isLoading)
    return (
      <ForbesShell>
        <div className="utility-page container-narrow">
          <p className="eyebrow">Article</p>
          <h1>Loading article</h1>
        </div>
      </ForbesShell>
    );
  if (!article)
    return (
      <ForbesShell>
        <div className="utility-page container-narrow">
          <p className="eyebrow">ARTICLE NOT FOUND</p>
          <h1>This story doesn&apos;t exist.</h1>
          <p className="utility-page__dek">
            The article may have moved, or it may not have been published.
          </p><div style={{ marginTop: 24, display: "flex", gap: 12 }}><Link href="/" className="button button--dark">Back to Home</Link></div></div></ForbesShell>
    );
  const story = {
    id: String(article.article.id),
    slug: article.article.slug,
    category: article.category?.name ?? "News",
    title: article.article.title,
    summary: article.article.dek ?? article.article.subtitle ?? "",
    author: article.author?.name ?? "Forbes50 newsroom",
    date:
      article.article.publishAt?.toLocaleDateString("en-US", {
        dateStyle: "long",
      }) ?? "",
    time: "",
    image: article.heroMedia?.url ?? "",
  };
  const relatedStories = (latestQuery.data ?? []).map(mapEditorialStory).filter(item => item.id !== story.id).slice(0, 3);

  const siteUrl = "https://www.forbes50.com";
  const articleUrl = `${siteUrl}/article/${story.slug}`;
  
  const seoElement = <SEO 
      title={story.title}
      description={story.summary}
      url={articleUrl}
      image={story.image ? (story.image.startsWith('http') ? story.image : siteUrl + story.image) : ''}
      imageWidth={article.heroMedia?.width || undefined}
      imageHeight={article.heroMedia?.height || undefined}
      imageAlt={article.heroMedia?.altText || story.title}
      jsonLd={{
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": articleUrl
      },
      "headline": story.title,
      "image": story.image ? [
          {
            "@type": "ImageObject",
            "url": story.image.startsWith('http') ? story.image : siteUrl + story.image,
            "contentUrl": story.image.startsWith('http') ? story.image : siteUrl + story.image,
            "name": article.article.imageCredit || story.title,
            "caption": article.article.imageCaption || article.heroMedia?.altText || story.title,
            "representativeOfPage": true
          }
        ] : undefined,
      "datePublished": article.article.publishAt?.toISOString(),
      "dateModified": article.article.modifiedAt?.toISOString() || article.article.publishAt?.toISOString(),
      "author": {
          "@type": "Person",
          "name": story.author,
          ...(story.author === "Daksh Sagar Gaikwad" ? {
            "url": "https://www.forbes50.com/people/daksh-sagar-gaikwad",
            "sameAs": ["https://www.forbes50.com/people/daksh-sagar-gaikwad"]
          } : {}),
          ...(article.author?.slug ? {
            "url": `https://www.forbes50.com/authors/${article.author.slug}`
          } : {})
        },
      "publisher": {
        "@type": "NewsMediaOrganization",
        "name": "FORBES50",
        "url": "https://www.forbes50.com",
        "publishingPrinciples": "https://www.forbes50.com/editorial-standards",
        "ethicsPolicy": "https://www.forbes50.com/ethics",
        "correctionsPolicy": "https://www.forbes50.com/corrections",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.forbes50.com/favicon.jpg",
          "contentUrl": "https://www.forbes50.com/favicon.jpg"
        }
      },
      ...(article.category?.name ? { "articleSection": article.category.name } : {}),
      "isAccessibleForFree": true,
      "inLanguage": "en"
    }}
    extraJsonLd={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://www.forbes50.com"
        },
        ...(article.category ? [{
          "@type": "ListItem",
          "position": 2,
          "name": article.category.name,
          "item": `https://www.forbes50.com/${(article.category.slug ?? article.category.name ?? "").toLowerCase().replace(/ /g, "-")}`
        }] : []),
        {
          "@type": "ListItem",
          "position": article.category ? 3 : 2,
          "name": story.title,
          "item": articleUrl
        }
      ]
    }}
  />;

  return (
    <ForbesShell>
      {seoElement}
      <article className="article-page">
        <div className="article-header container-narrow">
          <Link href={`/${story.category.toLowerCase()}`} className="back-link">
            <ArrowLeft size={14} /> {story.category}
          </Link>
          <p className="eyebrow">{story.category}</p>
          <h1>{story.title}</h1>
          <p className="article-dek">{story.summary}</p>
          <div className="article-byline">
            <div className="author-avatar">
              {story.author
                .split(" ")
                .map(part => part[0])
                .join("")}
            </div>
            <div>
              <p>
                By <strong>{story.author}</strong>
              </p>
              <StoryMeta author="" date={story.date} time={story.time} />
            </div>
          </div>
        </div>
        <div className="article-hero container-wide">
          <Image
            src={story.image}
            alt={article.heroMedia?.altText || story.title}
            width={article.heroMedia?.width || undefined}
            height={article.heroMedia?.height || undefined}
            loading="eager"
            decoding="async"
            fetchPriority="high"
              title={story.title.includes('Daksh Sagar Gaikwad') ? "Daksh Sagar Gaikwad: The Next Generation — From Classrooms to a Global Stage" : undefined}
          />
          {article.article.imageCaption && <p className="image-caption">{article.article.imageCaption}</p>}
        </div>
        <div className="article-body-wrap">
          <aside className="article-share">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(story.title + ' ' + articleUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on WhatsApp"
              className="share-button"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Z" /><path d="M14 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Z" /><path d="M9.5 13.5c1.5 1 3.5 1 5 0" /></svg>
            </a>
            <a
              href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(story.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on X"
              className="share-button"
            >
              <Twitter size={18} />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              className="share-button"
            >
              <Linkedin size={18} />
            </a>
            <button
              aria-label="Copy Link"
              className="share-button"
              onClick={() => {
                navigator.clipboard?.writeText(articleUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
            >
              <Share2 size={18} />
            </button>
            {copied && <span className="share-tooltip">Link copied</span>}
          </aside>
          <div className="article-body">
            {article.article.body ? article.article.body.split(/\n{2,}/).map((paragraph, index) => {
              if (paragraph.startsWith('## ')) {
                return <h2 key={`${article.article.id}-${index}`}>{paragraph.replace(/^##\s*/, '')}</h2>;
              }
              return <p className={index === 0 ? "article-lede" : undefined} key={`${article.article.id}-${index}`}>{paragraph}</p>;
            }) : <p className="article-lede">Article body is unavailable.</p>}
            {story.slug === "the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage" && (
              <div style={{ margin: "32px 0", padding: "24px 28px", background: "var(--bg-subtle, #f8f8f6)", border: "1px solid var(--border, #e0e0d8)", borderRadius: "4px" }}>
                <p className="eyebrow" style={{ marginBottom: "8px" }}>Featured Subject Profile</p>
                <h3 style={{ margin: "0 0 8px" }}>Daksh Sagar Gaikwad</h3>
                <p style={{ margin: "0 0 16px", fontSize: "0.95rem", color: "var(--text-secondary)" }}>
                  Co-Founder &amp; Founding Engineer at Cytheia. Student innovator working at the intersection of AI, electronics, and youth-led engineering.
                </p>
                <Link href="/people/daksh-sagar-gaikwad" className="button button--dark" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", padding: "8px 16px" }}>
                  View Full Profile &amp; Bio <ArrowUpRight size={14} />
                </Link>
              </div>
            )}
            <div className="author-box">
              <div className="author-avatar author-avatar--large">
                {story.author
                  .split(" ")
                  .map(part => part[0])
                  .join("")}
              </div>
              <div>
                <p className="eyebrow">Written by</p>
                <h3>{story.author}</h3>
                {article.author?.bio && <p>{article.author.bio}</p>}
                {article.author?.slug && (
                  <Link href={`/people/${article.author.slug}`} className="text-link">
                    View profile <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
        <section className="related-stories container-wide section-rule-top">
          <div className="section-heading">
            <h2>Related stories</h2>
            <Link href="/" className="text-link">
              More from FORBES50 <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="related-stories__grid">
            {relatedStories.map(item => (
                <Link href={`/article/${item.slug}`} key={item.id}>
                  <Image src={item.image} alt="" />
                  <p className="eyebrow">{item.category}</p>
                  <h3>{item.title}</h3>
                  <StoryMeta
                    author={item.author}
                    date={item.date}
                    time={item.time}
                  />
                </Link>
              ))}
          </div>
        </section>
      </article>
    </ForbesShell>
  );
}

export function CategoryPage() {
  const [, params] = useRoute<{ category: string }>("/:category");
  const latestQuery = trpc.editorial.latest.useQuery();
  const category = params?.category
    ? params.category.charAt(0).toUpperCase() + params.category.slice(1)
    : "Business";
  const stories = (latestQuery.data ?? []).map(mapEditorialStory);
  const categoryStories = stories.filter(story => story.category.toLowerCase() === category.toLowerCase());
  const visible = [...categoryStories, ...stories.filter(story => !categoryStories.some(item => item.id === story.id))];
  if (!visible.length) return <ForbesShell><div className="category-page container-wide"><div className="category-header section-rule-bottom"><p className="eyebrow">FORBES50 newsroom</p><h1>{category}</h1><p>No published stories are currently available.</p></div></div></ForbesShell>;
  return (
    <ForbesShell>
      <div className="category-page container-wide">
        <div className="category-header section-rule-bottom">
          <p className="eyebrow">FORBES50 newsroom</p>
          <h1>{category}</h1>
          <p>
            Reporting, analysis and perspective on the people, companies and
            ideas defining {category.toLowerCase()}.
          </p>
        </div>
        <section className="category-lead">
          <Link
            href={`/article/${visible[0].slug}`}
            className="category-lead__story"
          >
            <Image src={visible[0].image} alt="" />
            <div>
              <p className="eyebrow">{visible[0].category}</p>
              <h2>{visible[0].title}</h2>
              <p>{visible[0].summary}</p>
              <StoryMeta
                author={visible[0].author}
                date={visible[0].date}
                time={visible[0].time}
              />
            </div>
          </Link>
          <div className="category-lead__side">
            {visible.slice(1, 4).map(story => (
              <Link href={`/article/${story.slug}`} key={story.id}>
                <p className="eyebrow">{story.category}</p>
                <h3>{story.title}</h3>
                <StoryMeta
                  author={story.author}
                  date={story.date}
                  time={story.time}
                />
              </Link>
            ))}
          </div>
        </section>
        <section className="category-latest section-rule-top">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The latest</p>
              <h2>More {category}</h2>
            </div>
            <span className="category-count">
              {visible.length} stories
            </span>
          </div>
          <div className="category-story-grid">
            {[...visible, ...stories].slice(0, 6).map((story, index) => (
              <Link
                href={`/article/${story.slug}`}
                className={`category-story-card ${index === 0 ? "category-story-card--wide" : ""}`}
                key={`${story.id}-${index}`}
              >
                <Image src={story.image} alt="" />
                <div>
                  <p className="eyebrow">{story.category}</p>
                  <h3>{story.title}</h3>
                  <p>{story.summary}</p>
                  <StoryMeta
                    author={story.author}
                    date={story.date}
                    time={story.time}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="category-trending section-rule-top">
          <div className="section-heading">
            <h2>Trending in {category}</h2>
            <Link href="/" className="text-link">
              Back to home <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="trending-list">
            {stories.slice(0, 4).map((story, index) => (
              <Link
                href={`/article/${story.slug}`}
                className="trending-row"
                key={story.id}
              >
                <span className="trending-row__number">0{index + 1}</span>
                <div>
                  <h3>{story.title}</h3>
                  <span>
                    {story.category} · {story.time}
                  </span>
                </div>
                <ChevronRight size={16} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </ForbesShell>
  );
}

export function RankingPage() {
  return (
    <ForbesShell>
      <div className="ranking-page container-wide">
        <div className="ranking-header section-rule-bottom">
          <div>
            <p className="eyebrow">FORBES50 lists</p>
            <h1>50 Under 50</h1>
            <p>
              The builders, operators and investors shaping the next chapter of
              the global economy.
            </p>
          </div>
          <div className="ranking-header__meta">
            <span>Edition</span>
            <strong>2026</strong>
            <span>Status</span>
            <strong>Not published</strong>
          </div>
        </div>
        <div className="ranking-intro">
          <p>Rankings will appear here when an authorized editorial list is published.</p>
          <Link href="/about" className="text-link">
            Read the methodology <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="ranking-table-wrap" style={{ padding: '80px 0', textAlign: 'center', borderTop: '1px solid var(--line)' }}>
          <p style={{ color: 'var(--text-muted)' }}>The definitive ranking of the builders, operators and investors shaping the next chapter of the global economy.</p>
          <p style={{ marginTop: 8, fontStyle: 'italic' }}>Status: Not yet published</p>
        </div>
        <div className="ranking-note">
          <span className="development-label">Unpublished</span>
          <p>
            No ranking data is currently published.
          </p>
        </div>
      </div>
    </ForbesShell>
  );
}

export function ProfilePage({
  type = "person",
  slug,
}: {
  type?: "person" | "company" | "author";
  slug?: string;
}) {
  const [, params] = useRoute<{ slug: string }>("/:type/:slug");
  const resolvedSlug = slug ?? params?.slug;
  const company = type === "company";
  const author = type === "author";
  const latestQuery = trpc.editorial.latest.useQuery();
  const stories = (latestQuery.data ?? []).map(mapEditorialStory);

  // Daksh Sagar Gaikwad — facts drawn only from the uploaded poster/authorized source material
  
  const personQuery = trpc.people.bySlug.useQuery({ slug: resolvedSlug ?? "" }, { enabled: type === "person" && !!resolvedSlug });
  const companyQuery = trpc.companies.bySlug.useQuery({ slug: resolvedSlug ?? "" }, { enabled: company && !!resolvedSlug });
  const authorQuery = trpc.authors.bySlug.useQuery({ slug: resolvedSlug ?? "" }, { enabled: author && !!resolvedSlug });
  
  const entityData = type === "person" ? personQuery.data : type === "company" ? companyQuery.data : authorQuery.data;
  
  // Daksh Sagar Gaikwad �  facts drawn only from the uploaded poster/authorized source material
  const isDaksh = resolvedSlug === "daksh-sagar-gaikwad";
  
  const entityName = (entityData && 'name' in entityData ? entityData.name : null) || (isDaksh ? "Daksh Sagar Gaikwad" : company ? "Company Profile" : author ? "Author Profile" : "People Profile");
  const entityRole = (entityData && 'title' in entityData ? entityData.title : null) || (entityData && 'industry' in entityData ? entityData.industry : null) || (isDaksh ? "Co-Founder & Founding Engineer, Cytheia" : company ? "Industry � Location" : "Role � Organization");
  const entityBio = (entityData && 'bio' in entityData ? entityData.bio : null) || (entityData && 'description' in entityData ? entityData.description : null) || (isDaksh ? "Building at the intersection of AI, electronics and youth innovation. Projects and collaborations with IIT Bombay and IIT Delhi." : company ? "Company profile available when authorized entity data is published." : "People profile available when authorized entity data is published.");

  const profileUrl = isDaksh
    ? "https://www.forbes50.com/people/daksh-sagar-gaikwad"
    : `https://www.forbes50.com/${type}/${resolvedSlug || ""}`;

  return (
    <ForbesShell>
      <SEO
        title={`${entityName} � FORBES50`}
        description={entityBio}
        url={profileUrl}
        image={isDaksh ? "https://www.forbes50.com/daksh-sagar-gaikwad-cover.jpg" : undefined}
        jsonLd={isDaksh ? {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "dateCreated": "2026-10-01T00:00:00Z",
          "dateModified": "2026-10-12T00:00:00Z",
          "mainEntity": {
            "@type": "Person",
            "name": "Daksh Sagar Gaikwad",
            "jobTitle": "Co-Founder & Founding Engineer",
            "worksFor": {
              "@type": "Organization",
              "name": "Cytheia"
            },
            "description": "Student entrepreneur and founding engineer at Cytheia, working at the intersection of artificial intelligence, electronics and youth innovation.",
            "image": "https://www.forbes50.com/daksh-sagar-gaikwad-cover.jpg",
            "url": "https://www.forbes50.com/people/daksh-sagar-gaikwad",
            "sameAs": [
              "https://www.forbes50.com/article/the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage"
            ]
          }
        } : undefined}
      />
      <div className="profile-page container-wide">
        <Link href="/" className="back-link">
          <ArrowLeft size={14} /> Back to FORBES50
        </Link>
        <div className="profile-header">
          <div className="profile-header__portrait">
            {isDaksh ? (
              <img src="/daksh-sagar-gaikwad-cover.jpg" alt="Daksh Sagar Gaikwad" />
            ) : (
              <img src={company ? IMAGES.fab : IMAGES.leader2} alt="" />
            )}
          </div>
          <div>
            <p className="eyebrow">
              {isDaksh ? "Entrepreneurship · Special Profile" : company ? "Company profile" : "People profile"}
            </p>
            <h1>{entityName}</h1>
            <p className="profile-header__role">
              {isDaksh
                ? "Co-Founder & Founding Engineer, Cytheia"
                : company
                ? "Industry · Location"
                : "Role · Organization"}
            </p>
            <p className="profile-header__bio">
              {entityBio}
            </p>
          </div>
        </div>
        <div className="profile-layout">
          <div>
            {isDaksh ? (
              <>
                <section className="profile-section">
                  <p className="eyebrow">Profile</p>
                  <h2>From Classrooms to a Global Stage</h2>
                  <p>
                    Daksh Sagar Gaikwad is a student entrepreneur and founding engineer at Cytheia, a company working at
                    the intersection of artificial intelligence, electronics and youth innovation. His work spans AI research
                    and applied electronics, with collaborative projects alongside teams at IIT Bombay and IIT Delhi.
                  </p>
                  <p>
                    Gaikwad represents a new generation of Indian builders — those who move fluidly between the academic
                    and the applied, treating the classroom as a launchpad rather than a destination. His focus: solving
                    real problems through technology and contributing to global impact from an early stage.
                  </p>
                </section>
                <section className="profile-section section-rule-top">
                  <p className="eyebrow">Cytheia</p>
                  <h2>Building the Infrastructure of Tomorrow</h2>
                  <p>
                    Cytheia operates at the convergence of AI and electronics. As co-founder and founding engineer,
                    Gaikwad has been central to shaping the company's technical foundation and product direction.
                    Further details about Cytheia's products, funding and team are subject to authorized disclosure.
                  </p>
                </section>
                <section className="profile-section section-rule-top">
                  <div className="section-heading">
                    <h2>Related Stories</h2>
                    <Link className="text-link" href="/entrepreneurship">
                      View all <ArrowUpRight size={14} />
                    </Link>
                  </div>
                  <div className="profile-stories">
                    <Link href="/article/the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage">
                      <p className="eyebrow">Cover Story • Entrepreneurship</p>
                      <h3>The Next Generation: Daksh Sagar Gaikwad — From Classrooms to a Global Stage</h3>
                      <StoryMeta author="Forbes50 Editorial" date="October 2026" time="Cover Feature" />
                    </Link>
                    {stories.filter(s => s.slug !== "the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage").slice(0, 2).map(story => (
                      <Link href={`/article/${story.slug}`} key={story.id}>
                        <p className="eyebrow">{story.category}</p>
                        <h3>{story.title}</h3>
                        <StoryMeta author={story.author} date={story.date} time={story.time} />
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <>
                <section className="profile-section">
                  <p className="eyebrow">Overview</p>
                  <h2>
                    {company
                      ? "A company built around useful intelligence."
                      : "Profile available when authorized entity data is published."}
                  </h2>
                  <p>
                    Profile pages connect biography, leadership, stories, interviews, companies and ranking
                    appearances without duplicating content.
                  </p>
                  <p>
                    This profile is available when authorized entity data is published via the CMS.
                  </p>
                </section>
                <section className="profile-section section-rule-top">
                  <div className="section-heading">
                    <h2>Latest stories</h2>
                    <Link className="text-link" href="/">
                      View all <ArrowUpRight size={14} />
                    </Link>
                  </div>
                  <div className="profile-stories">
                    {stories.slice(0, 3).map(story => (
                      <Link href={`/article/${story.slug}`} key={story.id}>
                        <p className="eyebrow">{story.category}</p>
                        <h3>{story.title}</h3>
                        <StoryMeta author={story.author} date={story.date} time={story.time} />
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
          <aside className="profile-aside">
            <p className="eyebrow">At a glance</p>
            <dl>
              {isDaksh ? (
                <>
                  <dt>Focus</dt>
                  <dd>AI · Electronics · Innovation</dd>
                  <dt>Company</dt>
                  <dd>Cytheia</dd>
                  <dt>Role</dt>
                  <dd>Co-Founder & Founding Engineer</dd>
                  <dt>Collaborations</dt>
                  <dd>IIT Bombay · IIT Delhi</dd>
                  <dt>Category</dt>
                  <dd>Student Entrepreneur</dd>
                </>
              ) : (
                <>
                  <dt>{company ? "Industry" : "Focus"}</dt>
                  <dd>Not published</dd>
                  <dt>{company ? "Location" : "Company"}</dt>
                  <dd>Not published</dd>
                  <dt>{company ? "Founded" : "Role"}</dt>
                  <dd>Not published</dd>
                </>
              )}
            </dl>
            <Link href="/rankings" className="text-link">
              See ranking appearances <ArrowUpRight size={14} />
            </Link>
          </aside>
        </div>
      </div>
    </ForbesShell>
  );
}


export function UtilityPage({
  title,
  eyebrow,
  description,
  kind = "standard",
}: {
  title: string;
  eyebrow: string;
  description: string;
  kind?: "standard" | "account" | "subscription";
}) {
  const [submitted, setSubmitted] = useState(false);
  const [, navigate] = useLocation();
  return (
    <ForbesShell>
      <div
        className={`utility-page container-narrow ${kind === "subscription" ? "utility-page--subscription" : ""}`}
      >
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="utility-page__dek">{description}</p>
        {kind === "subscription" ? (
          <div className="plans">
            <div className="plan">
              <p className="eyebrow">Digital access</p>
              <h2>Reader</h2>
              <div className="plan-price">
                $0 <span>/ digital access</span>
              </div>
              <ul>
                <li>
                  <Check size={15} /> Full newsroom preview
                </li>
                <li>
                  <Check size={15} /> The FORBES50 Brief
                </li>
                <li>
                  <Check size={15} /> Save articles
                </li>
              </ul>
              <button
                className="button button--dark"
                onClick={() => setSubmitted(true)}
              >
                {submitted ? "Interest noted" : "Register interest"}
              </button>
            </div>
            <div className="plan plan--dark">
              <p className="eyebrow">Future access</p>
              <h2>FORBES50+</h2>
              <div className="plan-price">Coming soon</div>
              <ul>
                <li>
                  <Check size={15} /> Member-only analysis
                </li>
                <li>
                  <Check size={15} /> Events and briefings
                </li>
                <li>
                  <Check size={15} /> No payment processing yet
                </li>
              </ul>
              <button
                className="button button--light"
                onClick={() => setSubmitted(true)}
              >
                {submitted ? "Interest noted" : "Register interest"}
              </button>
            </div>
          </div>
        ) : kind === "account" ? (
          <div className="utility-card">
            <div className="utility-card__icon">
              <UserRound size={24} />
            </div>
            <h2>Sign in to your FORBES50 account</h2>
            <p>
              Save stories, manage newsletters and build a private reading list.
              Authentication requires an active identity provider.
            </p>
            
            <button
              className="button button--dark"
              disabled
            >
              Sign in unavailable <ArrowUpRight size={15} />
            </button>
            <Link href="/register" className="text-link">
              Create an account <ArrowUpRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="utility-card">
            <p className="eyebrow">Editorial architecture</p>
            <h2>A quiet place for the next step.</h2>
            <p>
              This route is intentionally kept simple while the connected
              publishing, newsletter and account systems are configured.
            </p>
            <Link href="/" className="button button--dark">
              Return to FORBES50 <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </ForbesShell>
  );
}

export function SearchPage() {
  const [term, setTerm] = useState('');
  const [query, setQuery] = useState('');
  
  const searchQuery = trpc.editorial.search.useQuery(
    { term: query },
    { enabled: query.length > 0 }
  );

  const stories = (searchQuery.data ?? []).map(mapEditorialStory);

  return (
    <ForbesShell>
      <div className="category-page container-wide">
        <div className="category-header section-rule-bottom">
          <p className="eyebrow">FORBES50 Archive</p>
          <h1>Search Stories</h1>
          <form 
            onSubmit={e => { e.preventDefault(); setQuery(term); }}
            style={{ display: 'flex', gap: 12, marginTop: 24, maxWidth: 500 }}
          >
            <input 
              type="search" 
              placeholder="Search companies, people, or topics..." 
              value={term}
              onChange={e => setTerm(e.target.value)}
              className="newsletter-input"
              style={{ flex: 1, padding: '12px 16px', border: '1px solid var(--line)', borderRadius: 0, backgroundColor: 'transparent' }}
            />
            <button type="submit" className="button button--dark">Search</button>
          </form>
        </div>

        {query && searchQuery.isLoading && (
          <p style={{ padding: '40px 0' }}>Searching for '{query}'...</p>
        )}

        {query && !searchQuery.isLoading && stories.length === 0 && (
          <p style={{ padding: '40px 0' }}>No stories found matching '{query}'.</p>
        )}

        {!query && (
          <p style={{ padding: '40px 0', color: 'var(--text-muted)' }}>Enter a search term to explore the archive.</p>
        )}

        {stories.length > 0 && (
          <div className="category-grid" style={{ marginTop: 40, paddingBottom: 80 }}>
            {stories.map((story, index) => (
              <Link
                href={`/article/${story.slug}`}
                className="category-story-card"
                key={`${story.id}-${index}`}
              >
                <Image src={story.image} alt="" />
                <div>
                  <p className="eyebrow">{story.category}</p>
                  <h3>{story.title}</h3>
                  <p>{story.summary}</p>
                  <StoryMeta
                    author={story.author}
                    date={story.date}
                    time={story.time}
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </ForbesShell>
  );
}


export function LicensePage() {
  const pageUrl = "https://www.forbes50.com/license";
  return (
    <ForbesShell>
      <SEO
        title="Content License & Permissions — FORBES50"
        description="Official content license, permissions policy, trademark notices, and rights holder disclosures for FORBES50."
        url={pageUrl}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Content License & Permissions — FORBES50",
          "url": pageUrl,
          "description": "Official content license, permissions policy, trademark notices, and rights holder disclosures for FORBES50.",
          "isPartOf": {
            "@type": "WebSite",
            "name": "FORBES50",
            "url": "https://www.forbes50.com"
          },
          "publisher": {
            "@type": "NewsMediaOrganization",
            "name": "FORBES50",
            "url": "https://www.forbes50.com"
          }
        }}
      />
      <div className="container-narrow" style={{ padding: '80px 0 120px' }}>
        <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: 32, marginBottom: 48 }}>
          <p className="eyebrow">Legal &amp; Transparency</p>
          <h1 style={{ marginTop: 8 }}>Content License &amp; Permissions</h1>
          <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>Last updated: October 2026</p>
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

          <section style={{ borderTop: '1px solid var(--line)', paddingTop: 32 }}>
            <h2 style={{ marginBottom: 16 }}>12. Editorial Standards &amp; Policies</h2>
            <p>
              To learn more about our journalistic standards, fact-checking procedures, and newsroom guidelines, please visit our <a href="/editorial-standards"><strong>Editorial Standards</strong></a> page.
            </p>
          </section>

        </div>
      </div>
    </ForbesShell>
  );
}
