import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import AdminPage from "./pages/Admin";
import { ArticlePage, CategoryPage, ProfilePage, RankingPage, UtilityPage } from "./pages/EditorialPages";

// Full editorial IA — all category routes
const categories = [
  "business", "entrepreneurship", "billionaires", "money", "innovation",
  "technology", "leadership", "lifestyle", "real-estate", "education",
  "healthcare", "ai", "careers", "politics", "reviews", "lists",
  "advisor", "digital-assets", "games", "newsletters", "finance",
  "markets", "startups", "investing", "companies", "culture", "opinion", "interviews",
];

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/article/:slug" component={ArticlePage} />
    {/* Named person profiles — add specific slugs before the catch-all */}
    <Route path="/people/daksh-sagar-gaikwad" component={() => <ProfilePage type="person" slug="daksh-sagar-gaikwad" />} />
    <Route path="/rankings" component={RankingPage} />
    <Route path="/people/:slug" component={() => <ProfilePage type="person" />} />
    <Route path="/companies/:slug" component={() => <ProfilePage type="company" />} />
    <Route path="/account" component={() => <UtilityPage eyebrow="Your account" title="Your reading life, in one place." description="Save stories, manage newsletters and follow the ideas shaping the world." kind="account" />} />
    <Route path="/login" component={() => <UtilityPage eyebrow="Account access" title="Welcome back." description="Sign in is ready for the connected FORBES50 account system." kind="account" />} />
    <Route path="/register" component={() => <UtilityPage eyebrow="Account access" title="Create your FORBES50 account." description="Build a private reading list and receive the stories that matter to you." kind="account" />} />
    <Route path="/subscription" component={() => <UtilityPage eyebrow="Membership" title="A sharper view of what comes next." description="Subscription access will be available when payment processing is configured." kind="subscription" />} />
    <Route path="/admin" component={AdminPage} />
    {categories.map((category) => <Route key={category} path={`/${category}`} component={CategoryPage} />)}
    <Route path="/404" component={() => <UtilityPage eyebrow="404" title="This story doesn't exist." description="The page you are looking for may have moved, or it may not have been published yet." />} />
    <Route component={() => <UtilityPage eyebrow="404" title="This story doesn't exist." description="The page you are looking for may have moved, or it may not have been published yet." />} />
  </Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
