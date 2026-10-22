import {
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Clock3,
  TrendingUp,
} from "lucide-react";
import React from "react";
import { Link } from "wouter";
import ForbesShell from "@/components/ForbesShell";
import { IMAGES } from "@/lib/content";
import { trpc } from "@/lib/trpc";

type Story = {
  id: string;
  slug: string;
  category: string;
  title: string;
  summary: string;
  author: string;
  date: string;
  time: string;
  image: string;
};

function getResponsiveImageProps(src: string | null | undefined, targetWidth?: number | string) {
  if (!src) return { src: "", srcSet: undefined, sizes: undefined };

  // Forbes Fastly IO image transformation support
  if (src.includes("imageio.forbes.com")) {
    const cleanUrl = src.replace(/[?&]format=\w+/g, "").replace(/[?&]width=\d+/g, "");
    const separator = cleanUrl.includes("?") ? "&" : "?";
    
    // Generate WebP srcset variants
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
      sizes: "(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 800px"
    };
  }

  return { src, srcSet: undefined, sizes: undefined };
}

function Image({
  src,
  alt,
  className = "",
  width,
  height,
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  sizes: customSizes,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  loading?: "eager" | "lazy";
  decoding?: "async" | "sync" | "auto";
  fetchPriority?: "high" | "low" | "auto";
  sizes?: string;
}) {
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
        fetchPriority={fetchPriority}
      />
    </div>
  );
}

function StoryMeta({
  story,
  dark = false,
}: {
  story: Story;
  dark?: boolean;
}) {
  return (
    <div className={`story-meta ${dark ? "story-meta--dark" : ""}`}>
      <span>{story.author}</span>
      <span>·</span>
      <span>{story?.time}</span>
    </div>
  );
}

export default function Home() {
  const latestQuery = trpc.editorial.latest.useQuery();
  const stories: Story[] = (latestQuery.data ?? []).map(({ article, author, category, heroMedia }) => ({
    id: String(article.id),
    slug: article.slug,
    category: category?.name ?? "News",
    title: article.title,
    summary: article.dek ?? article.subtitle ?? "",
    author: author?.name ?? "Forbes50 newsroom",
    date: article.publishAt?.toLocaleDateString("en-US", { dateStyle: "long" }) ?? "",
    time: "",
    image: heroMedia?.url ?? "",
  }));
  
  if (latestQuery.isLoading) return <ForbesShell><div className="container-wide homepage"><section className="homepage-intro"><div><p className="eyebrow">The global business briefing</p><h1>Business moves<br /><em>the world forward.</em></h1></div></section></div></ForbesShell>;
  // Strictly separate stories to prevent duplication across modules
  const usedStoryIds = new Set<string>();

  const getUnusedStory = (filterFn?: (s: Story) => boolean) => {
    const story = stories.find(s => !usedStoryIds.has(s.id) && (!filterFn || filterFn(s)));
    if (story) usedStoryIds.add(story.id);
    return story;
  };

  const lead = getUnusedStory() || stories[0];
  const supporting = [
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
  ].filter(Boolean) as Story[];

  const trendingStories = [
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
  ].filter(Boolean);
  
  const trending = trendingStories.map((story, index) => ({ 
    number: String(index + 1).padStart(2, "0"), 
    title: story?.title, 
    category: story?.category, 
    time: story?.time, 
    slug: story?.slug 
  }));

  const latestFeature = getUnusedStory();
  const latestSupport = [
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
  ].filter(Boolean) as Story[];

  const groupedStories = stories.reduce((acc, story) => {
    if (usedStoryIds.has(story.id)) return acc;
    if (!acc[story?.category]) acc[story?.category] = [];
    acc[story?.category].push(story);
    return acc;
  }, {} as Record<string, Story[]>);

  if (!lead) return <ForbesShell><div className="container-wide homepage"><section className="homepage-intro"><div><p className="eyebrow">The global business briefing</p><h1>Business moves<br /><em>the world forward.</em></h1></div><p className="homepage-intro__dek">No published articles are currently available.</p></section></div></ForbesShell>;


  return (
    <ForbesShell>
      {/* Market data provider integration pending. Configure MARKET_DATA_API_KEY to enable ticker. */}
      <div className="container-wide homepage">
        <section className="homepage-intro">
          <div>
            <p className="eyebrow">The global business briefing</p>
            <h1>
              Business moves
              <br />
              <em>the world forward.</em>
            </h1>
          </div>
          <p className="homepage-intro__dek">
            Independent reporting and sharp analysis for the people building
            what comes next.
          </p>
        </section>
        <section className="hero-grid section-rule-top">
          <Link href={`/article/${lead.slug}`} className="hero-story">
            <Image
              src={lead.image}
              alt={lead.title}
              className="hero-story__image"
              width={800}
              height={1000}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, (max-width: 1100px) 700px, 800px"
            />
            <div className="hero-story__copy">
              <p className="eyebrow">{lead.category}</p>
              <h2>{lead.title}</h2>
              <p className="hero-story__summary">{lead.summary}</p>
              <StoryMeta story={lead} />
            </div>
          </Link>
          <div className="supporting-stories">
            {supporting.slice(0, 3).map((story, index) => (
              <Link
                href={`/article/${story?.slug}`}
                className="supporting-story"
                key={story.id}
              >
                <Image src={story.image} alt={story.title} width={136} height={98} sizes="(max-width: 768px) 112px, 136px" />
                <div>
                  <p className="eyebrow">{story?.category}</p>
                  <h3>{story?.title}</h3>
                  <StoryMeta story={story} />
                </div>
                <span className="supporting-story__number">0{index + 2}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="trending-section section-rule-top">
          <div className="section-heading">
            <div>
              <p className="eyebrow">What readers are following</p>
              <h2>Trending</h2>
            </div>
            <Link className="text-link" href="/search">
              View all stories <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="trending-list">
            {trending.map(item => (
              <Link
                href={`/article/${item.slug}`}
                className="trending-row"
                key={item.number}
              >
                <span className="trending-row__number">{item.number}</span>
                <div>
                  <h3>{item.title}</h3>
                  <span>
                    {item.category} · {item.time} read
                  </span>
                </div>
                <ChevronRight size={17} />
              </Link>
            ))}
          </div>
        </section>

        <section className="latest-section section-rule-top">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The daily edit</p>
              <h2>Latest stories</h2>
            </div>
            <Link className="text-link" href="/business">
              Browse the newsroom <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="latest-grid">
            {latestFeature && (<div className="latest-feature">
              <Link href={`/article/${latestFeature?.slug}`}>
                <Image
                  src={latestFeature?.image}
                  alt={latestFeature?.title || ""}
                  width={400}
                  height={260}
                />
                <div className="latest-feature__copy">
                  <p className="eyebrow">{latestFeature?.category}</p>
                  <h3>{latestFeature?.title}</h3>
                  <p>{latestFeature?.summary}</p>
                  <StoryMeta story={latestFeature} />
                </div></Link></div>)}<div className="latest-list">
              {latestSupport.map(story => (
                <Link
                  href={`/article/${story?.slug}`}
                  key={story.id}
                  className="latest-row"
                >
                  <Image src={story.image} alt={story.title} width={108} height={77} />
                  <div>
                    <p className="eyebrow">{story?.category}</p>
                    <h3>{story?.title}</h3>
                    <StoryMeta story={story} />
                  </div>
                  <Bookmark size={16} />
                </Link>
              ))}
            </div>
          </div>
        </section>

              {(() => {
        const renderedCats = new Set<string>();
        return ['Billionaires', 'Money', 'Markets', 'Innovation', 'Leadership', 'Business', 'Small Business', 'Lifestyle', 'Real Estate', 'Technology', 'AI', 'Politics', 'Education', 'Healthcare', 'Careers', 'Reviews', 'Lists', 'Advisor'].map(catName => {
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
              eyebrow={`${catKey} stories`}
              intro={`The latest reporting and analysis in ${catKey}.`}
              featured={catFeatured}
              support={catSupport.slice(0, 3)}
            />
          );
        });
      })()}

        <section className="ranking-preview section-rule-top">
          <div className="section-heading">
            <div>
              <p className="eyebrow">FORBES50 lists</p>
              <h2>Forbes50 Lists</h2>
            </div>
            <Link href="/rankings" className="text-link">
              Explore rankings <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="ranking-preview__grid" style={{ display: 'block', padding: '40px 0', textAlign: 'center' }}>
            <p style={{ color: 'var(--muted)' }}>The comprehensive directory of leaders and innovators is updated annually.</p>
            <Link href="/rankings" className="button button--outline" style={{ marginTop: 16 }}>
              View all lists <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        <NewsletterSection />
      </div>
    </ForbesShell>
  );
}

function NewsletterSection() {
  const [email, setEmail] = React.useState("");
  const mutation = trpc.newsletter.subscribe.useMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ email, source: "homepage" });
  };

  return (
    <section className="newsletter-module section-rule-top">
      <div>
        <p className="eyebrow">The essential briefing</p>
        <h2>The FORBES50 Brief</h2>
        <p>Business, markets and technology stories worth your attention, delivered twice a week.</p>
      </div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="home-email">Email address</label>
        <div className="newsletter-field">
          <input
            id="home-email"
            type="email"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            placeholder="you@company.com"
            required
            disabled={mutation.isPending || mutation.isSuccess}
          />
          <button className="button button--dark" type="submit" disabled={mutation.isPending || mutation.isSuccess}>
            {mutation.isPending ? "Submitting..." : mutation.isSuccess ? "Subscribed!" : "Subscribe"} <ArrowUpRight size={15} />
          </button>
        </div>
        <small>{mutation.isSuccess ? "Thank you for subscribing." : mutation.isError ? "An error occurred." : "Join our free editorial newsletter."}</small>
      </form>
    </section>
  );
}

function EditorialSection({
  title,
  eyebrow,
  intro,
  featured,
  support,
}: {
  title: string;
  eyebrow: string;
  intro: string;
  featured: Story;
  support: Story[];
}) {
  return (
    <section className="editorial-section section-rule-top">
      <div className="section-heading editorial-section__heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
          <p>{intro}</p>
        </div>
        <Link className="text-link" href={`/${title.toLowerCase()}`}>
          View all {title} <ArrowUpRight size={14} />
        </Link>
      </div>
      <div className="editorial-section__grid">
        <Link href={`/article/${featured.slug}`} className="editorial-feature">
          <Image src={featured.image} alt={featured.title} width={400} height={226} />
          <div>
            <p className="eyebrow">{featured.category}</p>
            <h3>{featured.title}</h3>
            <p>{featured.summary}</p>
            <StoryMeta story={featured} />
          </div>
        </Link>
        <div className="editorial-support">
          {support.map(story => (
            <Link
              href={`/article/${story?.slug}`}
              className="editorial-support__row"
              key={story.id}
            >
              <div>
                <p className="eyebrow">{story?.category}</p>
                <h3>{story?.title}</h3>
                <StoryMeta story={story} />
              </div>
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
