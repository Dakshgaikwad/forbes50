const fs = require('fs');

let dbCode = fs.readFileSync('server/db.ts', 'utf8');

if (!dbCode.includes('readCount: integer("read_count")')) {
  dbCode = dbCode.replace(
    /export const articles = pgTable\("articles", \{[\s\S]*?\}\);/m,
    match => {
      const parts = match.split('\n});');
      return parts[0] + ',\n  readCount: integer("read_count").default(0)\n});';
    }
  );
  fs.writeFileSync('server/db.ts', dbCode, 'utf8');
  console.log('Added readCount to articles table');
} else {
  console.log('readCount already exists');
}
