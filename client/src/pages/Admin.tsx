import { AuthPage } from "./AuthPages";
import { useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  List,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Link } from "wouter";
import ForbesShell from "@/components/ForbesShell";
import { adminNav } from "@/lib/content";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

const iconMap: Record<
  string,
  React.ComponentType<{ size?: number; strokeWidth?: number }>
> = {
  dashboard: LayoutDashboard,
  article: FileText,
  draft: FileText,
  published: FileText,
  calendar: CalendarDays,
  people: Users,
  media: ImageIcon,
  ranking: List,
  home: LayoutDashboard,
  analytics: BarChart3,
  settings: Settings,
};

type AdminStory = { id: string; title: string; author: string; time: string; category: string; image: string };

export default function AdminPage() {
  const { user, loading } = useAuth();
  const latestQuery = trpc.editorial.latest.useQuery();
  const syncMutation = trpc.editorial.syncForbesContent.useMutation();
  const stories = (latestQuery.data ?? []).map(({ article, author, category, heroMedia }) => ({
    id: String(article.id),
    title: article.title,
    author: author?.name ?? "",
    time: article.publishAt?.toLocaleDateString("en-US") ?? "",
    category: category?.name ?? "",
    image: heroMedia?.url ?? "",
  }));
  const [active, setActive] = useState("Overview");
  const [navOpen, setNavOpen] = useState(false);
  if (loading)
    return (
      <ForbesShell>
        <div className="utility-page container-narrow">
          <p className="eyebrow">Editorial CMS</p>
          <h1>Checking access</h1>
        </div>
      </ForbesShell>
    );
  if (!user || !["admin", "editor"].includes(user.role))
    return (
      <ForbesShell>
        <div className="utility-page container-narrow">
          <p className="eyebrow">Editorial CMS</p>
          <h1>Access restricted</h1>
          <p className="utility-page__dek">
            Editorial tools are available only to authorized newsroom staff.
          </p>
        </div>
      </ForbesShell>
    );
  return (
    <ForbesShell>
      <div className="admin-app">
        <aside className={`admin-sidebar ${navOpen ? "is-open" : ""}`}>
          <div className="admin-sidebar__top">
            <Link href="/" className="wordmark wordmark--admin">
              FORBES<span>50</span>
            </Link>
            <span className="admin-badge">CMS</span>
            <button
              className="icon-button admin-close"
              onClick={() => setNavOpen(false)}
              aria-label="Close admin navigation"
            >
              <X size={18} />
            </button>
          </div>
          <div className="admin-sidebar__section">
            <p className="eyebrow">Workspace</p>
            {adminNav.map(item => {
              const Icon = iconMap[item.icon] ?? FileText;
              return (
                <button
                  className={active === item.label ? "is-active" : ""}
                  key={item.label}
                  onClick={() => {
                    setActive(item.label);
                    setNavOpen(false);
                  }}
                >
                  <Icon size={16} strokeWidth={1.7} />
                  <span>{item.label}</span>
                  {["Articles", "Drafts"].includes(item.label) && (
                    <b>{item.label === "Drafts" ? 8 : 24}</b>
                  )}
                </button>
              );
            })}
          </div>
          <div className="admin-sidebar__bottom">
            <div className="admin-user">
              <div className="author-avatar">ED</div>
              <div>
                <strong>Editorial desk</strong>
                <span>Editorial workspace</span>
              </div>
            </div>
            <Link href="/" className="text-link">
              View publication <ArrowUpRight size={14} />
            </Link>
          </div>
        </aside>
        <div className="admin-main">
          <div className="admin-mobile-bar">
            <button
              className="icon-button"
              onClick={() => setNavOpen(true)}
              aria-label="Open admin navigation"
            >
              <Menu size={20} />
            </button>
            <span>Editorial CMS</span>
            <Link href="/" className="text-link">
              View site <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="admin-main__inner">
            <div className="admin-heading">
              <div>
                <p className="eyebrow">Editorial desk</p>
                <h1>{active}</h1>
                <p>
                  Manage the systems behind a premium international publication.
                </p>
              </div>
              <div className="admin-heading__actions">
                <button className="button button--outline">
                  <Search size={15} /> Search
                </button>
                <button className="button button--outline" onClick={() => syncMutation.mutate()} disabled={syncMutation.isPending}>
                  {syncMutation.isPending ? "Syncing" : "Sync Forbes Content"}
                </button>
                <button className="button button--dark">
                  <Plus size={15} /> New article
                </button>
              </div>
            </div>
            {active === "Overview" ? (
              <Overview stories={stories} />
            ) : (
              <AdminSection title={active} stories={stories} />
            )}
          </div>
        </div>
      </div>
    </ForbesShell>
  );
}

function Overview({ stories }: { stories: AdminStory[] }) {
  return (
    <>
      <div className="admin-kpis">
        <Kpi label="Page views" value="184,260" change="+12.4%" />
        <Kpi label="Published stories" value="248" change="+18 this month" />
        <Kpi label="Newsletter signups" value="12,480" change="+8.6%" />
        <Kpi label="Avg. read time" value="04:38" change="+0:22" />
      </div>
      <div className="admin-grid">
        <section className="admin-panel admin-panel--wide">
          <div className="admin-panel__head">
            <div>
              <p className="eyebrow">Audience overview</p>
              <h2>Reading activity</h2>
            </div>
            <button className="select-button">
              Last 30 days <ChevronDown size={14} />
            </button>
          </div>
          <div className="chart-placeholder">
            <div className="chart-y">
              <span>40k</span>
              <span>30k</span>
              <span>20k</span>
              <span>10k</span>
              <span>0</span>
            </div>
            <div className="chart-lines">
              <i />
              <i />
              <i />
              <i />
              <div className="chart-area" />
              <svg
                viewBox="0 0 720 220"
                preserveAspectRatio="none"
                aria-label="Demo reading activity chart"
              >
                <path
                  d="M0 190 C 50 160, 75 170, 115 132 S 190 116, 220 135 S 275 150, 320 90 S 385 105, 425 80 S 500 126, 540 72 S 600 86, 650 42 S 690 54, 720 25"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              </svg>
              <div className="chart-x">
                <span>Sep 1</span>
                <span>Sep 8</span>
                <span>Sep 15</span>
                <span>Sep 22</span>
                <span>Sep 27</span>
              </div>
            </div>
          </div>
          <div className="demo-disclaimer">Analytics provider is not configured.</div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel__head">
            <div>
              <p className="eyebrow">Workflow</p>
              <h2>Editorial queue</h2>
            </div>
            <MoreHorizontal size={18} />
          </div>
          <div className="workflow-list">
            <div>
              <span className="workflow-dot workflow-dot--amber" />
              <div>
                <strong>In review</strong>
                <small>12 articles</small>
              </div>
              <b>12</b>
            </div>
            <div>
              <span className="workflow-dot workflow-dot--blue" />
              <div>
                <strong>Scheduled</strong>
                <small>5 articles</small>
              </div>
              <b>05</b>
            </div>
            <div>
              <span className="workflow-dot workflow-dot--green" />
              <div>
                <strong>Published</strong>
                <small>24 this month</small>
              </div>
              <b>24</b>
            </div>
            <div>
              <span className="workflow-dot workflow-dot--gray" />
              <div>
                <strong>Drafts</strong>
                <small>8 articles</small>
              </div>
              <b>08</b>
            </div>
          </div>
          <Link href="/admin/articles" className="text-link">
            Open workflow <ArrowUpRight size={14} />
          </Link>
        </section>
      </div>
      <div className="admin-grid admin-grid--three">
        <section className="admin-panel">
          <p className="eyebrow">Top story</p>
          <div className="admin-top-story">
            <img src={stories[0]?.image ?? ""} alt="" />
            <h3>{stories[0]?.title ?? "No published stories"}</h3>
            <span>{stories[0]?.author ?? ""} · {stories[0]?.time ?? ""}</span>
          </div>
        </section>
        <section className="admin-panel">
          <p className="eyebrow">Media library</p>
          <div className="media-summary">
            <strong>1,482</strong>
            <span>assets managed</span>
            <div className="media-bar">
              <i />
              <i />
              <i />
              <i />
            </div>
            <small>JPG · PNG · WEBP · AVIF</small>
          </div>
        </section>
        <section className="admin-panel">
          <p className="eyebrow">Homepage</p>
          <div className="homepage-summary">
            <strong>11</strong>
            <span>active modules</span>
            <Link href="/admin/homepage" className="text-link">
              Reorder modules <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}

function Kpi({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: string;
}) {
  return (
    <div className="admin-kpi">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{change}</small>
    </div>
  );
}

function AdminSection({ title, stories }: { title: string; stories: AdminStory[] }) {
  const articleList = title.toLowerCase().includes("article") || ["Drafts", "Published", "Scheduled"].includes(title);
  return (
    <section className="admin-section-card">
      <div className="admin-panel__head">
        <div>
          <p className="eyebrow">{title}</p>
          <h2>{articleList ? "Editorial workflow" : `${title} workspace`}</h2>
        </div>
        <button className="button button--dark">
          <Plus size={15} /> Add new
        </button>
      </div>
      {articleList ? (
        <div className="admin-table">
          <div className="admin-table__head">
            <span>Story</span>
            <span>Section</span>
            <span>Status</span>
            <span>Updated</span>
          </div>
          {stories.map((story, index) => (
            <div className="admin-table__row" key={story.id}>
              <div className="admin-table__story">
                <img src={story.image} alt="" />
                <div>
                  <strong>{story.title}</strong>
                  <small>
                    {story.author} · {story.time}
                  </small>
                </div>
              </div>
              <span>{story.category}</span>
              <span
                className={`status-badge status-badge--${index % 3 === 0 ? "green" : index % 3 === 1 ? "amber" : "gray"}`}
              >
                {index % 3 === 0
                  ? "PUBLISHED"
                  : index % 3 === 1
                    ? "REVIEW"
                    : "DRAFT"}
              </span>
              <span>
                Sep {27 - index}, 2026 <MoreHorizontal size={16} />
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="architecture-grid">
          {[
            "Structured fields",
            "Role-based access",
            "Media references",
            "Audit history",
            "SEO metadata",
            "Version control",
          ].map(item => (
            <div key={item}>
              <span className="architecture-icon">
                <Settings size={16} />
              </span>
              <h3>{item}</h3>
              <p>
                Ready for connected {title.toLowerCase()} records and future CMS
                actions.
              </p>
            </div>
          ))}
        </div>
      )}
      <div className="demo-disclaimer">
        This is a production-oriented interface preview. Mutations, publishing
        approvals and uploads connect through the database and storage layer
        when enabled.
      </div>
    </section>
  );
}
