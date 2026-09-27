# Production configuration

The repository keeps the approved public UI and uses Drizzle with Supabase PostgreSQL. No editorial or market values are bundled as production data.

## Required

- `DATABASE_URL`: Supabase PostgreSQL connection string for published articles, authors, categories, media, rankings, and newsletter records.
- `JWT_SECRET`: server-only session signing secret.
- `VITE_APP_ID`: OAuth application id.
- `VITE_OAUTH_PORTAL_URL`: browser OAuth portal URL.
- `OAUTH_SERVER_URL`: server-side OAuth API base URL.
- `OWNER_OPEN_ID`: authorized owner account id for initial admin assignment.
- `SITE_URL`: canonical public origin, including scheme.

## Optional integrations

- `EDITORIAL_FEED_URL`: authorized JSON feed. Each item needs `sourceId`, `title`, and `slug`; ingestion creates drafts and skips an existing `sourceId`.
- `MARKET_DATA_PROVIDER`: provider name, or `none` (default).
- `MARKET_DATA_API_KEY`: server-only market provider credential.
- `MARKET_DATA_BASE_URL`: authorized provider base URL. The adapter requests `/quotes` and never substitutes values when unavailable.
- `NEWSLETTER_PROVIDER`: provider name, or `none` (default). Signup delivery is not connected yet.
- `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY`: existing platform services, when used.

## Not configured in this repository

- An authorized editorial feed and its credentials.
- A market-data provider and credentials.
- A newsletter delivery provider.
- Permanent object-storage credentials for editorial uploads.
- A production analytics provider.

Until those services are configured, the application must report unavailable data and editors must publish authorized records through the protected editorial API. Do not promote the bundled prototype records or add credentials to source control.

## Verification

```text
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
pnpm test
```

The previous root-level SQL files are MySQL history and are not used by the PostgreSQL configuration. Fresh Supabase migrations are generated into `drizzle/postgres` after setting a real `DATABASE_URL`; no destructive database command is required.

Exact initialization command, after securely setting the connection string in the environment:

```text
export DATABASE_URL
pnpm run db:generate
pnpm run db:migrate
```

Use the Supabase direct or transaction-pooler PostgreSQL connection string according to the deployment environment. Do not commit it or place it in client-side variables.

## API surface

- `editorial.latest`: published article list.
- `editorial.bySlug`: published article lookup; drafts, archived records, and unknown slugs return no result.
- `editorial.search`: published article search across title, dek, author, and category.
- `editorial.create`, `editorial.update`, `editorial.setStatus`: editor/admin-protected CMS mutations.
- `GET /robots.txt` and `GET /sitemap.xml`: server-generated SEO endpoints.

The public homepage and category/ranking/profile screens still contain legacy prototype presentation paths and need a follow-up data wiring pass before this can be called a complete production launch.
