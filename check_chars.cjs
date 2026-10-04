const fs = require('fs');
const content = fs.readFileSync('server/data/forbes-homepage-bootstrap.json', 'utf8');
console.log('“ count:', (content.match(/“/g) || []).length);
console.log('” count:', (content.match(/”/g) || []).length);
console.log('’ count:', (content.match(/’/g) || []).length);
console.log('— count:', (content.match(/—/g) || []).length);
console.log('FFFD count:', (content.match(/\uFFFD/g) || []).length);
