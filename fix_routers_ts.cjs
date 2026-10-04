const fs = require('fs');
let code = fs.readFileSync('server/routers.ts', 'utf8');

if (!code.includes('import { eq }')) {
  code = code.replace(
    'import * as db from "./db";',
    'import * as db from "./db";\nimport { articles } from "../drizzle/schema";\nimport { eq } from "drizzle-orm";'
  );
}

code = code.replace(/db\.articles/g, 'articles');
code = code.replace(/db\.eq/g, 'eq');
code = code.replace(/if \(duplicate\) \{/g, 'if (dbObj && duplicate) {');
code = code.replace(/if \(changed\) \{/g, 'if (dbObj && changed) {');

fs.writeFileSync('server/routers.ts', code, 'utf8');
console.log('Fixed routers TS errors');
