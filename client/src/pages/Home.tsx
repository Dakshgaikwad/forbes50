import {
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Clock3,
  TrendingUp,
} from "lucide-react";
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
  src: string;
  alt: string;
  className?: string;
}) {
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
      <span>·</span>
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
  if (!stories.length) return <ForbesShell><div className="container-wide homepage"><section className="homepage-intro"><div><p className="eyebrow">The global business briefing</p><h1>Business moves<br /><em>the world forward.</em></h1></div><p className="homepage-intro__dek">No published articles are currently available.</p></section></div></ForbesShell>;
  const [lead, ...supporting] = stories;
  const latestFeature = stories[4] ?? lead;
  const businessFeature = stories[6] ?? lead;
  const technologyFeature = stories[1] ?? lead;
  return (
    <ForbesShell>
      <div className="market-ticker" aria-label="Market data unavailable">
        <div className="container-wide market-ticker__inner">
          <span className="market-ticker__label">
            <TrendingUp size={14} /> Market snapshot
          </span>
          <div className="market-ticker__items">
            <span>
              S&amp;P 500 <b>Delayed</b>
            </span>
            <span>
              NASDAQ <b>Delayed</b>
            </span>
            <span>
              DOW <b>Delayed</b>
            </span>
            <span>
              GOLD <b>Unavailable</b>
            </span>
            <span>
              OIL <b>Unavailable</b>
            </span>
            <span>
              BTC <b>Unavailable</b>
            </span>
          </div>
          <span className="market-ticker__note">Feed unavailable</span>
        </div>
      </div>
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
            <div className="latest-feature">
              <Link href={`/article/${latestFeature.slug}`}>
                <Image
                  src={latestFeature.image}
                  alt="Executive portrait for a business profile"
                />
                <div className="latest-feature__copy">
                  <p className="eyebrow">{latestFeature.category}</p>
                  <h3>{latestFeature.title}</h3>
                  <p>{latestFeature.summary}</p>
                  <StoryMeta story={latestFeature} />
                </div>
              </Link>
            </div>
            <div className="latest-list">
              {stories.slice(5, 8).map(story => (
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

        <EditorialSection
          title="Business"
          eyebrow="The boardroom"
          intro="The decisions, systems and people reshaping how companies compete."
          featured={businessFeature}
          support={stories.slice(2, 5)}
        />
        <EditorialSection
          title="Technology"
          eyebrow="The new infrastructure"
          intro="The ideas and engineering changing the economics of the world."
          featured={technologyFeature}
          support={stories.slice(0, 3)}
        />

        <section className="finance-band section-rule-top">
          <div className="finance-band__intro">
            <p className="eyebrow">Finance &amp; markets</p>
            <h2>A clear view of the forces moving capital.</h2>
            <p>Market data will appear here when the authorized provider is configured.</p>
            <Link href="/finance" className="button button--dark">
              Explore finance <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="finance-snapshot">
            <div className="finance-snapshot__head">
              <span>Markets snapshot</span>
              <span className="status-dot">
                <i /> Delayed data
              </span>
            </div>
            {[
              "S&P 500",
              "NASDAQ Composite",
              "EUR / USD",
              "Gold",
              "Bitcoin",
            ].map(label => (
              <div className="finance-row" key={label}>
                <span>{label}</span>
                <b>—</b>
                <small>Unavailable</small>
              </div>
            ))}
          </div>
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
          <div className="ranking-preview__grid">
            <div>
              <h3>50 Under 50</h3>
              <p>
                Founders and operators defining the next chapter of business.
              </p>
              <Link href="/rankings" className="text-link">
                View list <ArrowUpRight size={14} />
              </Link>
            </div>
            <div>
              <h3>Founders to Watch</h3>
              <p>People worth knowing before they are household names.</p>
              <Link href="/rankings" className="text-link">
                View list <ArrowUpRight size={14} />
              </Link>
            </div>
            <div>
              <h3>Top Technology Leaders</h3>
              <p>
                The builders translating technical ambition into durable
                organizations.
              </p>
              <Link href="/rankings" className="text-link">
                View list <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        <section className="newsletter-module section-rule-top">
          <div>
            <p className="eyebrow">The essential briefing</p>
            <h2>The FORBES50 Brief</h2>
            <p>
              Business, markets and technology stories worth your attention,
              delivered twice a week.
            </p>
          </div>
          <form onSubmit={event => event.preventDefault()}>
            <label htmlFor="home-email">Email address</label>
            <div className="newsletter-field">
              <input
                id="home-email"
                type="email"
                placeholder="you@company.com"
                required
              />
              <button className="button button--dark" type="submit">
                Subscribe <ArrowUpRight size={15} />
              </button>
            </div>
            <small>Subscription service is not configured.</small>
          </form>
        </section>
      </div>
    </ForbesShell>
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
