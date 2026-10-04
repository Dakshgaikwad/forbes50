const fs = require('fs');
let content = fs.readFileSync('client/src/index.css', 'utf8');

// Modify the desktop hero image to avoid cropping
content = content.replace(
  '.hero-story__image { height: 440px; }',
  '.hero-story__image { height: auto; aspect-ratio: 4/5; max-height: 85vh; }\n.hero-story__image img { object-fit: contain; object-position: center; width: 100%; height: 100%; }'
);

// Modify the mobile hero image to avoid cropping
content = content.replace(
  '.hero-story__image { height: 250px; margin-bottom: 21px; }',
  '.hero-story__image { height: auto; aspect-ratio: 4/5; max-height: 60vh; margin-bottom: 21px; }'
);

fs.writeFileSync('client/src/index.css', content, 'utf8');
console.log('Hero CSS fixed');
