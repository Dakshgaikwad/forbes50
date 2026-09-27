export type Story = {
  id: string;
  slug: string;
  category: string;
  title: string;
  summary: string;
  author: string;
  date: string;
  time: string;
  image: string;
  featured?: boolean;
};

export const IMAGES = {
  executive: "/manus-storage/executive-portrait_54eed5df.jpg",
  markets: "/manus-storage/markets-city_a5a6503f.jpg",
  fab: "/manus-storage/semiconductor-fab_bbf0a837.jpg",
  chip: "/manus-storage/chip-closeup_da5336d8.jpeg",
  leader: "/manus-storage/leader-portrait_b3c9748f.jpg",
  leader2: "/manus-storage/leader-portrait-2_2c573668.jpg",
} as const;

export const categories = [
  "Business",
  "Finance",
  "Markets",
  "Technology",
  "Entrepreneurship",
  "Startups",
  "Leadership",
  "Innovation",
  "Investing",
  "Companies",
  "People",
  "Culture",
  "Lists",
  "Rankings",
  "Interviews",
  "Opinion",
];

export const stories: Story[] = [
  {
    id: "story-1",
    slug: "ai-infrastructure-new-competitive-advantage",
    category: "Technology",
    title: "AI Infrastructure Is Becoming the New Competitive Advantage",
    summary: "The companies pulling ahead are treating compute, data and energy as strategic assets—not background plumbing.",
    author: "Maya Chen",
    date: "September 27, 2026",
    time: "7 min read",
    image: IMAGES.chip,
    featured: true,
  },
  {
    id: "story-2",
    slug: "new-race-for-global-semiconductor-leadership",
    category: "Markets",
    title: "Inside the New Race for Global Semiconductor Leadership",
    summary: "A new industrial map is taking shape across Asia, Europe and North America.",
    author: "Daniel Okafor",
    date: "September 26, 2026",
    time: "6 min read",
    image: IMAGES.fab,
  },
  {
    id: "story-3",
    slug: "private-capital-next-generation-software",
    category: "Finance",
    title: "Why Private Capital Is Moving Into the Next Generation of Software",
    summary: "Investors are looking beyond the application layer for durable infrastructure businesses.",
    author: "Rhea Patel",
    date: "September 25, 2026",
    time: "5 min read",
    image: IMAGES.markets,
  },
  {
    id: "story-4",
    slug: "founders-building-industrial-ai",
    category: "Entrepreneurship",
    title: "The Founders Building Companies Around Industrial AI",
    summary: "A closer look at the operators translating machine intelligence into factory-floor gains.",
    author: "Jon Bell",
    date: "September 24, 2026",
    time: "8 min read",
    image: IMAGES.executive,
  },
  {
    id: "story-5",
    slug: "new-economics-of-global-technology",
    category: "Business",
    title: "The New Economics of Global Technology",
    summary: "Scale is no longer enough. The next decade will reward companies that can coordinate across borders.",
    author: "Leila Morrison",
    date: "September 23, 2026",
    time: "9 min read",
    image: IMAGES.leader,
  },
  {
    id: "story-6",
    slug: "leadership-without-theatre",
    category: "Leadership",
    title: "Leadership Without the Theatre",
    summary: "The executives quietly rebuilding trust in an era of constant visibility.",
    author: "Avery Singh",
    date: "September 22, 2026",
    time: "4 min read",
    image: IMAGES.leader2,
  },
  {
    id: "story-7",
    slug: "cities-compete-for-next-industrial-cycle",
    category: "Companies",
    title: "How Cities Are Competing for the Next Industrial Cycle",
    summary: "From research corridors to port infrastructure, place is back at the centre of strategy.",
    author: "Nadia Ward",
    date: "September 21, 2026",
    time: "6 min read",
    image: IMAGES.markets,
  },
  {
    id: "story-8",
    slug: "founder-playbook-for-patient-growth",
    category: "Startups",
    title: "A Founder’s Playbook for Patient Growth",
    summary: "Three patterns from the companies choosing focus over velocity.",
    author: "Maya Chen",
    date: "September 20, 2026",
    time: "5 min read",
    image: IMAGES.executive,
  },
];

export const trending = [
  { number: "01", title: "AI infrastructure is becoming the new competitive advantage", category: "Technology", time: "7 min" },
  { number: "02", title: "Inside the new race for global semiconductor leadership", category: "Markets", time: "6 min" },
  { number: "03", title: "The operators making industrial AI useful", category: "Entrepreneurship", time: "8 min" },
  { number: "04", title: "Private capital’s next software frontier", category: "Finance", time: "5 min" },
  { number: "05", title: "The case for a quieter kind of leadership", category: "Leadership", time: "4 min" },
];

export const rankingMembers = [
  { rank: "01", name: "Alex Morgan", company: "Nova Systems", role: "Founder & CEO", category: "Technology", metric: "$X.XB", image: IMAGES.executive },
  { rank: "02", name: "Mina Okafor", company: "Arcwell Industries", role: "Co-founder", category: "Innovation", metric: "$X.XB", image: IMAGES.leader },
  { rank: "03", name: "Sofia Laurent", company: "Cinder Capital", role: "Managing Partner", category: "Finance", metric: "$X.XB", image: IMAGES.leader2 },
  { rank: "04", name: "Elias Reed", company: "Northstar Labs", role: "Chief Executive", category: "Business", metric: "$X.XB", image: IMAGES.executive },
  { rank: "05", name: "Priya Shah", company: "Morrow Health", role: "Founder & CEO", category: "Leadership", metric: "$X.XB", image: IMAGES.leader },
];

export const adminNav = [
  { label: "Overview", icon: "dashboard" },
  { label: "Articles", icon: "article" },
  { label: "Drafts", icon: "draft" },
  { label: "Published", icon: "published" },
  { label: "Scheduled", icon: "calendar" },
  { label: "Authors", icon: "people" },
  { label: "Media library", icon: "media" },
  { label: "Rankings", icon: "ranking" },
  { label: "Homepage", icon: "home" },
  { label: "Analytics", icon: "analytics" },
  { label: "Settings", icon: "settings" },
];

export function getStory(slug?: string) {
  return stories.find((story) => story.slug === slug) ?? stories[0];
}

export function getStoriesByCategory(category?: string) {
  const normalized = category?.toLowerCase();
  return stories.filter((story) => !normalized || story.category.toLowerCase() === normalized);
}
