# PostgreSQL migrations

This directory is the active Drizzle migration output for a fresh Supabase PostgreSQL database. The root-level SQL files and metadata are retained as legacy MySQL history and must not be applied to Supabase.

With a real, securely injected `DATABASE_URL`, generate the initial migration from `drizzle/schema.ts`, review it, then apply it:

```text
export DATABASE_URL
pnpm run db:generate
pnpm run db:migrate
```

No migration command has been run in this workspace because no database URL was available.