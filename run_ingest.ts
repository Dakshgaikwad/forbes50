import { ingestAuthorizedFeed } from './server/editorialIngestion';

async function main() {
  console.log('Running ingestion...');
  const result = await ingestAuthorizedFeed();
  console.log('Ingestion result:', result);
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
