const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Admin.tsx', 'utf8');

const lines = code.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('stories[0]?.author ?? ""')) {
    lines[i] = '            <span>{stories[0]?.author ?? ""} · {stories[0]?.time ?? ""}</span>';
  }
  if (lines[i].includes('{story.author}') && lines[i].includes('{story.time}')) {
    lines[i] = '                    {story.author} · {story.time}';
  }
}
fs.writeFileSync('client/src/pages/Admin.tsx', lines.join('\n'), 'utf8');
console.log('Fixed span');
