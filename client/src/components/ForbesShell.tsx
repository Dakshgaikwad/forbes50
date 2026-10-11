import React from 'react';
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowUpRight,
  ChevronRight,
  Menu,
  Search,
  UserRound,
  X,
  Mail,
  Linkedin,
  Instagram,
  Youtube,
} from "lucide-react";
import { categories } from "@/lib/content";
import { trpc } from "@/lib/trpc";

type ForbesShellProps = { children: React.ReactNode };

export default function ForbesShell({ children }: ForbesShellProps) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [compact, setCompact] = useState(false);
  const latestQuery = trpc.editorial.latest.useQuery();
  const { data: user } = trpc.auth.me.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation({ onSuccess: () => window.location.reload() });
  
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const searchQuery = trpc.editorial.search.useQuery(
    { term: debouncedSearch },
    { enabled: debouncedSearch.length > 0 }
  );

  const stories = latestQuery.data ?? [];
  const searchStories = searchQuery.data ?? [];

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 34);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setSearchTerm("");
    setDebouncedSearch("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location]);

  const results = debouncedSearch.trim() ? searchStories.slice(0, 5) : stories.slice(0, 4);

  return (
    <div className="site-shell">
      <header className={`publication-header ${compact ? "is-compact" : ""}`}>
        <div className="utility-bar">
          <div className="container-wide utility-bar__inner">
            <span>{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
            <nav aria-label="Utility navigation">
              <Link href="/markets">Markets</Link>
              <Link href="/newsletters">Newsletters</Link>
              {user ? (
                  <>
                    <Link href="/account">Account</Link>
                    <button onClick={() => logoutMutation.mutate()} className="text-link">Sign out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login">Sign In</Link>
                    <Link href="/register">Sign Up</Link>
                  </>
                )}
            </nav>
          </div>
        </div>
        <div className="main-header container-wide">
          <button
            className="icon-button header-menu-button"
            onClick={() => setMenuOpen(value => !value)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={22} strokeWidth={1.6} />
            ) : (
              <Menu size={22} strokeWidth={1.6} />
            )}
          </button>
          <Link href="/" className="wordmark" aria-label="FORBES50 home">
            FORBES<span>50</span>
          </Link>
          <div className="header-actions">
            <button
              className="icon-button header-search-button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
            >
              <Search size={20} strokeWidth={1.7} />
            </button>
            <Link
              className="icon-button account-button"
              href={user ? "/account" : "/login"} aria-label={user ? "Account" : "Sign In"}
            >
              <UserRound size={20} strokeWidth={1.7} />
            </Link>
            <Link href="/subscription" className="subscribe-button">
              Subscribe
            </Link>
          </div>
        </div>
        <nav className="topic-nav" aria-label="Primary navigation">
          <div className="container-wide topic-nav__inner">
            {categories.slice(0, 10).map(category => (
              <Link key={category} href={`/${category.toLowerCase().replace(/ /g, "-")}`}>
                {category}
              </Link>
            ))}
            <Link href="/rankings">
              Rankings <ArrowUpRight size={12} />
            </Link>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div
          className="mega-menu-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Publication menu"
        >
          <div className="mega-menu container-wide">
            <div className="mega-menu__categories">
              <p className="eyebrow">Explore FORBES50</p>
              <div className="mega-menu__grid">
                {categories.map(category => (
                  <Link key={category} href={`/${category.toLowerCase().replace(/ /g, "-")}`}>
                    {category}
                    <ChevronRight size={13} />
                  </Link>
                ))}
              </div>
            </div>
            <div className="mega-menu__topic">
              <p className="eyebrow">The big idea</p>
              <h2>
                Industrial intelligence is moving from the lab to the balance
                sheet.
              </h2>
              <p>
                Read the package on infrastructure, energy and the companies
                shaping the next cycle of technology.
              </p>
              {stories[0] && <Link href={`/article/${stories[0].article.slug}`} className="text-link">
                Explore the package <ArrowUpRight size={14} />
              </Link>}
            </div>
            {stories[1] && <Link href={`/article/${stories[1].article.slug}`} className="mega-menu__feature">
              <div className="image-frame">
                <img src={stories[1].heroMedia?.url ?? ""} alt="" />
              </div>
              <p className="eyebrow">{stories[1].category?.name ?? "News"}</p>
              <h3>{stories[1].article.title}</h3>
              <span>{stories[1].author?.name ?? "Forbes50 newsroom"}</span>
            </Link>}
            <div className="mega-menu__footer">
              <Link href="/">
                View all stories <ArrowUpRight size={14} />
              </Link>
              <span>Press Esc to close</span>
            </div>
          </div>
        </div>
      )}

      {searchOpen && (
        <div
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Search FORBES50"
        >
          <div className="search-overlay__panel">
            <div className="search-overlay__top container-wide">
              <Link href="/" className="wordmark wordmark--small">
                FORBES<span>50</span>
              </Link>
              <button
                className="icon-button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={22} />
              </button>
            </div>
            <div className="container-narrow search-overlay__content">
              <p className="eyebrow">Search the publication</p>
              <div className="search-field">
                <Search size={22} />
                <input
                  autoFocus
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search Forbes50"
                  aria-label="Search Forbes50"
                />
                <kbd>⌘ K</kbd>
              </div>
              <div className="search-results">
                {results.length ? (
                  results.map(({ article, category, author, heroMedia }) => (
                    <Link
                      className="search-result"
                      href={`/article/${article.slug}`}
                      key={article.id}
                    >
                      <div className="search-result__image" style={{ background: !heroMedia?.url ? "var(--line)" : "transparent" }}>{heroMedia?.url && <img src={heroMedia.url} alt="" />}</div>
                      <div>
                        <span className="eyebrow">{category?.name ?? "News"}</span>
                        <h3>{article.title}</h3>
                        <p>
                          {author?.name ?? "Forbes50 newsroom"} · {article.publishAt?.toLocaleDateString("en-US") ?? ""}
                        </p>
                      </div>
                      <ArrowUpRight size={16} />
                    </Link>
                  ))
                ) : (
                  <div className="empty-state">
                    <h3>No stories match that search.</h3>
                    <p>Try a broader topic, company or author.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <main>{children}</main>
      <footer className="site-footer">
        <div className="container-wide site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" className="wordmark wordmark--footer">
              FORBES<span>50</span>
            </Link>
            <p>
              Independent reporting on the companies, people and ideas shaping
              the global economy.
            </p>
            <div className="footer-socials">
              <a href="https://www.linkedin.com" aria-label="LinkedIn">
                <Linkedin size={16} />
              </a>
              <a href="https://www.instagram.com" aria-label="Instagram">
                <Instagram size={16} />
              </a>
              <a href="https://www.youtube.com" aria-label="YouTube">
                <Youtube size={16} />
              </a>
            </div>
          </div>
          <div className="site-footer__columns">
            <div>
              <p className="eyebrow">Explore</p>
              <Link href="/business">Business</Link>
              <Link href="/entrepreneurship">Entrepreneurship</Link>
              <Link href="/technology">Technology</Link>
              <Link href="/ai">AI</Link>
              <Link href="/finance">Finance</Link>
              <Link href="/markets">Markets</Link>
              <Link href="/billionaires">Billionaires</Link>
              <Link href="/leadership">Leadership</Link>
              <Link href="/innovation">Innovation</Link>
              <Link href="/rankings">Rankings</Link>
              <Link href="/people/daksh-sagar-gaikwad" className="text-muted">Featured: Daksh Sagar Gaikwad</Link>
            </div>
            <div>
              <p className="eyebrow">Company</p>
              <Link href="/about">About</Link>
              <Link href="/corporate">Corporate</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/careers">Careers</Link>
              <Link href="/newsroom">Newsroom</Link>
            </div>
            <div>
              <p className="eyebrow">Editorial</p>
              <Link href="/editorial-standards">Editorial Standards</Link>
              <Link href="/fact-checking">Fact-Checking</Link>
              <Link href="/ethics">Ethics Policy</Link>
              <Link href="/advertising">Advertising Policy</Link>
              <Link href="/contributors">Contribute</Link>
              <Link href="/corrections">Corrections</Link>
            </div>
            <div>
              <p className="eyebrow">Legal</p>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/accessibility">Accessibility</Link>
              <Link href="/content-license">Content License</Link>
              <a href="/rss.xml">RSS feed</a>
            </div>
          </div>
          <div className="footer-newsletter">
            <p className="eyebrow">The FORBES50 Brief</p>
            <h3>The week in business, markets and technology.</h3>
            <form
              onSubmit={event => {
                event.preventDefault();
                (
                  event.currentTarget.elements.namedItem(
                    "email"
                  ) as HTMLInputElement
                ).value = "";
              }}
            >
              <div className="newsletter-input">
                <Mail size={15} />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Email address"
                  aria-label="Email address"
                />
                <button type="submit" aria-label="Subscribe">
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </form>
            <small>
              By subscribing, you agree to our terms and privacy policy.
            </small>
          </div>
        </div>
        <div className="container-wide site-footer__bottom">
          <span>© 2026 FORBES50 Media Group.</span>
          <span>Editorial standards · Do not reproduce without permission</span>
        </div>
      </footer>
    </div>
  );
}

function FooterNewsletter() {
  const [email, setEmail] = React.useState("");
  const mutation = trpc.newsletter.subscribe.useMutation();

  return (
    <div className="footer-newsletter">
      <p className="eyebrow">The FORBES50 Brief</p>
      <h3>The week in business, markets and technology.</h3>
      <form
        onSubmit={event => {
          event.preventDefault();
          mutation.mutate({ email, source: "footer" });
        }}
      >
        <div className="newsletter-input">
          <Mail size={15} />
          <input
            name="email"
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email address"
            aria-label="Email address"
            disabled={mutation.isPending || mutation.isSuccess}
          />
          <button type="submit" aria-label="Subscribe" disabled={mutation.isPending || mutation.isSuccess}>
            <ArrowUpRight size={16} />
          </button>
        </div>
      </form>
      {mutation.isSuccess && <small style={{display: 'block', marginTop: 12}}>Thank you for subscribing.</small>}
    </div>
  );
}
