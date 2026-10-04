const fs = require('fs');
let bootstrap = JSON.parse(fs.readFileSync('server/data/forbes-homepage-bootstrap.json', 'utf8'));
const idx = bootstrap.findIndex(d => d.title.includes('Daksh Sagar Gaikwad'));
if (idx >= 0) {
  // Pin the sourceId to the existing DB record so the update won't fail on slug collision
  bootstrap[idx].sourceId = 'the-next-generation-from-classrooms-to-a-global-stage';
  bootstrap[idx].slug = 'the-next-generation-daksh-sagar-gaikwad-from-classrooms-to-a-global-stage';
  fs.writeFileSync('server/data/forbes-homepage-bootstrap.json', JSON.stringify(bootstrap, null, 2), 'utf8');
  console.log('Daksh sourceId pinned');
}
