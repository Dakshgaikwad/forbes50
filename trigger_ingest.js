const fetch = require('node-fetch') || globalThis.fetch;

async function run() {
  console.log('Triggering ingest on production...');
  const res = await fetch('https://www.forbes50.com/api/trpc/auth.syncForbesContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}) // Empty body for mutation
  });
  const data = await res.text();
  console.log('Response:', data);
}
run();
