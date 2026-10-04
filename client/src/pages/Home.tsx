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

function Image({
  src,
  alt,
  className = "",
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={`image-frame ${className}`} style={{ background: 'var(--line)' }}></div>
    );
  }
  return (
    <div className={`image-frame ${className}`}>
      <img src={src} alt={alt} loading="eager" />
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
      <span>Ã‚Â·</span>
      <span>{story.time}</span>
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
  const trending = stories.slice(0, 5).map((story, index) => ({ number: String(index + 1).padStart(2, "0"), title: story.title, category: story.category, time: story.time }));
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

  const latestFeature = getUnusedStory();
  const latestSupport = [
    getUnusedStory(),
    getUnusedStory(),
    getUnusedStory(),
  ].filter(Boolean) as Story[];

  const groupedStories = stories.reduce((acc, story) => {
    if (usedStoryIds.has(story.id)) return acc;
    if (!acc[story.category]) acc[story.category] = [];
    acc[story.category].push(story);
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
              alt="Close-up of a semiconductor chip"
              className="hero-story__image"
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
                href={`/article/${story.slug}`}
                className="supporting-story"
                key={story.id}
              >
                <Image src={story.image} alt="" />
                <div>
                  <p className="eyebrow">{story.category}</p>
                  <h3>{story.title}</h3>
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
                href={`/article/${stories.find(story => story.title.toLowerCase().includes(item.title.slice(0, 18).toLowerCase()))?.slug ?? stories[0].slug}`}
                className="trending-row"
                key={item.number}
              >
                <span className="trending-row__number">{item.number}</span>
                <div>
                  <h3>{item.title}</h3>
                  <span>
                    {item.category} Ã‚Â· {item.time} read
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
                  alt="Executive portrait for a business profile"
                />
                <div className="latest-feature__copy">
                  <p className="eyebrow">{latestFeature?.category}</p>
                  <h3>{latestFeature?.title}</h3>
                  <p>{latestFeature?.summary}</p>
                  <StoryMeta story={latestFeature} />
                </div></Link></div>)}<div className="latest-list">
              {latestSupport.map(story => (
                <Link
                  href={`/article/${story.slug}`}
                  key={story.id}
                  className="latest-row"
                >
                  <Image src={story.image} alt="" />
                  <div>
                    <p className="eyebrow">{story.category}</p>
                    <h3>{story.title}</h3>
                    <StoryMeta story={story} />
                  </div>
                  <Bookmark size={16} />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {Object.entries(groupedStories).map(([categoryName, categoryStories]) => {
          if (categoryStories.length < 1) return null;
          const [catFeatured, ...catSupport] = categoryStories;
          return (
            <EditorialSection
              key={categoryName}
              title={categoryName}
              eyebrow={`${categoryName} stories`}
              intro={`The latest reporting and analysis in ${categoryName}.`}
              featured={catFeatured}
              support={catSupport.slice(0, 3)}
            />
          );
        })}

        <section className="finance-band section-rule-top">
          <div className="finance-band__intro">
            <p className="eyebrow">Finance &amp; markets</p>
            <h2>A clear view of the forces moving capital.</h2>
            <p>Market data will appear here when the authorized provider is configured.</p>
            <Link href="/finance" className="button button--dark">
              Explore finance <ArrowUpRight size={15} />
            </Link>
          </div>
          {/* Market snapshot requires a real data provider. Configure MARKET_DATA_API_KEY. */}
          <Image
            src={IMAGES.markets}
            alt="Global financial district"
            className="finance-band__image"
          />
        </section>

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
          <Image src={featured.image} alt="" />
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
              href={`/article/${story.slug}`}
              className="editorial-support__row"
              key={story.id}
            >
              <div>
                <p className="eyebrow">{story.category}</p>
                <h3>{story.title}</h3>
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
