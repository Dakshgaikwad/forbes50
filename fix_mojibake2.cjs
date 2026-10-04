const fs = require('fs');
['client/src/App.tsx', 'client/src/components/ForbesShell.tsx', 'client/src/pages/EditorialPages.tsx'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/—/g, '\u2014');
  content = content.replace(/Ã‚�/g, '\u00B7');
  content = content.replace(/Ã¢â‚¬â€� /g, '\u2014 ');
  content = content.replace(/Ã¢â‚¬â€�/g, '\u2014');
  content = content.replace(/⌘/g, '\u2318');
  content = content.replace(/©/g, '\u00A9');
  fs.writeFileSync(file, content, 'utf8');
});
console.log('Fixed mojibake files 2');
