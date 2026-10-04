const fs = require('fs');
const path = require('path');

const mojibakePatterns = [
  /\u00C3/, // Ã
  /\u00C2/, // Â
  /\u00E2\u20AC/, // â€
  /\u00EF\u00BF\u00BD/, // ï¿½
  /A\u00B7/,
  /A\u00A0/,
  /A\u00B4/,
  /A,/
];

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist')) {
        results = results.concat(walk(file));
      }
    } else {
      if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.json')) {
        const content = fs.readFileSync(file, 'utf8');
        let matched = false;
        mojibakePatterns.forEach(pattern => {
          if (pattern.test(content)) {
            matched = true;
          }
        });
        if (matched) {
            results.push(file);
        }
      }
    }
  });
  return results;
}

const hits = walk('./client');
const serverHits = walk('./server');
const allHits = [...hits, ...serverHits];

console.log(JSON.stringify(allHits, null, 2));
console.log('Total files with mojibake:', allHits.length);
