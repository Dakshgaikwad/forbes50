const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

code = code.replace(
  "setMeta('description', description);",
  "setMeta('description', description);\n    setMeta('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');"
);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('Added robots meta');
