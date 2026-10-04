const fs = require('fs');

// 1. Fix bootstrap title
let bootstrap = JSON.parse(fs.readFileSync('server/data/forbes-homepage-bootstrap.json', 'utf8'));
const idx = bootstrap.findIndex(d => d.title.includes('The Next Generation') && d.title.includes('Classrooms'));
if (idx >= 0) {
  bootstrap[idx].title = 'The Next Generation: Daksh Sagar Gaikwad \u2014 From Classrooms to a Global Stage';
  bootstrap[idx].seoTitle = 'The Next Generation: Daksh Sagar Gaikwad \u2014 From Classrooms to a Global Stage | FORBES50';
  fs.writeFileSync('server/data/forbes-homepage-bootstrap.json', JSON.stringify(bootstrap, null, 2), 'utf8');
  console.log('Bootstrap title updated');
}
