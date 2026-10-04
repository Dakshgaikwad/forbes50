const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function merge() {
  const client = await pool.connect();
  try {
    const res = await client.query(`SELECT id, title, slug, "sourceId" FROM articles WHERE title ILIKE '%Daksh Sagar Gaikwad%' OR slug ILIKE '%daksh-sagar-gaikwad%' OR "sourceId" ILIKE '%daksh%' OR title ILIKE '%The Next Generation%'`);
    const articles = res.rows;
    console.log('Found articles:', articles);
    
    // The target canonical slug
    const canonicalSlug = 'the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage';
    
    if (articles.length > 1) {
      // Find the one that matches canonical or the oldest one
      let canonical = articles.find(a => a.slug === canonicalSlug) || articles[0];
      const duplicates = articles.filter(a => a.id !== canonical.id);
      
      for (const dup of duplicates) {
        console.log(`Merging ${dup.id} into ${canonical.id}`);
        // If there were any foreign keys (like bookmarks, etc), we would update them here.
        // For now, we will mark them as unpublished or delete them since we don't have user bookmarks yet.
        await client.query(`DELETE FROM articles WHERE id = $1`, [dup.id]);
      }
      
      // Ensure canonical has correct slug
      if (canonical.slug !== canonicalSlug) {
        await client.query(`UPDATE articles SET slug = $1, "sourceId" = $1 WHERE id = $2`, [canonicalSlug, canonical.id]);
        console.log('Updated canonical slug');
      }
    } else if (articles.length === 1) {
      console.log('Only one article found. Ensuring slug is correct.');
      if (articles[0].slug !== canonicalSlug) {
        await client.query(`UPDATE articles SET slug = $1, "sourceId" = $1 WHERE id = $2`, [canonicalSlug, articles[0].id]);
        console.log('Updated canonical slug');
      }
    } else {
      console.log('No articles found matching criteria.');
    }
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    client.release();
    pool.end();
  }
}
merge();
