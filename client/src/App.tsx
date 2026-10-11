import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import AdminPage from "./pages/Admin";
import { ArticlePage, CategoryPage, ProfilePage, RankingPage, UtilityPage, SearchPage, LicensePage } from "./pages/EditorialPages";
import { AboutPage, PrivacyPage, TermsPage, ContactPage, CareersPage, AccessibilityPage, NewsroomPage, CorrectionsPage, ContentLicensePage, EditorialStandardsPage, NewslettersPage, CorporatePage, FactCheckingPage, EthicsPage, AdvertisingPage, ContributorsPage } from "./pages/StaticPages";
import { AuthPage, AccountPage } from "./pages/AuthPages";
import CheckoutPage from "./pages/CheckoutPage";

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
    <Route path="/search" component={SearchPage} />
    <Route path="/license" component={LicensePage} />
    <Route path="/people/:slug" component={() => <ProfilePage type="person" />} />
    <Route path="/companies/:slug" component={() => <ProfilePage type="company" />} />
    <Route path="/account" component={AccountPage} />
    <Route path="/login" component={() => <AuthPage mode="login" />} />
    <Route path="/signup" component={() => <AuthPage mode="signup" />} />
    <Route path="/register" component={() => <AuthPage mode="signup" />} />
    <Route path="/forgot-password" component={() => <AuthPage mode="forgot" />} />
    <Route path="/subscription" component={() => <UtilityPage eyebrow="Membership" title="A sharper view of what comes next." description="Forbes50 premium subscriptions are currently accessed via private enterprise provisioning. Public checkout is currently disabled." />} />
    <Route path="/admin" component={AdminPage} />
    <Route path="/about" component={AboutPage} />
    <Route path="/privacy" component={PrivacyPage} />
    <Route path="/terms" component={TermsPage} />
    <Route path="/contact" component={ContactPage} />
    <Route path="/careers" component={CareersPage} />
    <Route path="/accessibility" component={AccessibilityPage} />
    <Route path="/newsroom" component={NewsroomPage} />

    <Route path="/editorial-standards" component={EditorialStandardsPage} />
    <Route path="/newsletters" component={NewslettersPage} />
    <Route path="/authors/:slug" component={() => <ProfilePage type="author" />} />
    <Route path="/authors" component={() => <UtilityPage eyebrow="Authors" title="Directory" description="Directory available soon." />} />
    <Route path="/people" component={() => <UtilityPage eyebrow="People" title="Directory" description="Directory available soon." />} />
    <Route path="/companies" component={() => <UtilityPage eyebrow="Companies" title="Directory" description="Directory available soon." />} />

    <Route path="/corrections" component={CorrectionsPage} />
    <Route path="/content-license" component={ContentLicensePage} />
    <Route path="/corporate" component={CorporatePage} />
    <Route path="/fact-checking" component={FactCheckingPage} />
    <Route path="/ethics" component={EthicsPage} />
    <Route path="/advertising" component={AdvertisingPage} />
    <Route path="/contributors" component={ContributorsPage} />
    <Route path="/editorial-cms" component={AdminPage} />
    {categories.map((category) => <Route key={category} path={`/${category}`} component={CategoryPage} />)}
    <Route path="/404" component={() => <UtilityPage eyebrow="404" title="This story doesn't exist." description="The page you are looking for may have moved, or it may not have been published yet." />} />
    <Route component={() => <UtilityPage eyebrow="404" title="This story doesn't exist." description="The page you are looking for may have moved, or it may not have been published yet." />} />
  </Switch>;
}

export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
