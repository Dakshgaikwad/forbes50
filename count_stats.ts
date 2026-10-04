import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './drizzle/schema';
import { count } from 'drizzle-orm';
import { ENV } from './server/_core/env';

async function main() {
  const pool = new Pool({ connectionString: ENV.databaseUrl });
  const db = drizzle(pool, { schema });
  
  const articlesCount = await db.select({ value: count() }).from(schema.articles);
  const authorsCount = await db.select({ value: count() }).from(schema.authors);
  const categoriesCount = await db.select({ value: count() }).from(schema.categories);
  const peopleCount = await db.select({ value: count() }).from(schema.people);
  const companiesCount = await db.select({ value: count() }).from(schema.companies);
  const modulesCount = await db.select({ value: count() }).from(schema.homepageModules);
  
  console.log(JSON.stringify({
    articles: articlesCount[0].value,
    authors: authorsCount[0].value,
    categories: categoriesCount[0].value,
    people: peopleCount[0].value,
    companies: companiesCount[0].value,
    modules: modulesCount[0].value
  }));
  
  process.exit(0);
}
main();
