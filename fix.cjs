const fs = require('fs');
const code = `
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
                href={\`/article/\${story.slug}\`}
                className="category-story-card"
                key={\`\${story.id}-\${index}\`}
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
`;
fs.appendFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
