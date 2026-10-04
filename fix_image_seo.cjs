const fs = require('fs');
let code = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');

// Update JSON-LD ImageObject
code = code.replace(
  /"image": story.image \? \[story.image.startsWith\('http'\) \? story.image : siteUrl \+ story.image\] : \[\],/,
  `"image": story.image ? {
        "@type": "ImageObject",
        "url": story.image.startsWith('http') ? story.image : siteUrl + story.image,
        "license": "https://www.forbes50.com/license",
        "acquireLicensePage": "https://www.forbes50.com/license"
      } : undefined,`
);

// Update Alt Text
code = code.replace(
  'alt={`${story.category} editorial photograph`}',
  'alt={story.title.includes(\'Daksh Sagar Gaikwad\') ? "Forbes50 special profile cover featuring Daksh Sagar Gaikwad — The Next Generation" : `${story.category} editorial photograph`}'
);

fs.writeFileSync('client/src/pages/EditorialPages.tsx', code, 'utf8');
console.log('Updated JSON-LD and Alt Text');
