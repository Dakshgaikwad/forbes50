const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

code = code.replace(
  /"url": story\.image\.startsWith\('http'\) \? story\.image : siteUrl \+ story\.image,/,
  `"url": story.image.startsWith('http') ? story.image : siteUrl + story.image,
        "contentUrl": story.image.startsWith('http') ? story.image : siteUrl + story.image,`
);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('Added contentUrl');
