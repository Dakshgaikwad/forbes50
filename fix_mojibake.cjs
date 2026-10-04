const fs = require('fs');
['client/src/App.tsx', 'client/src/components/ForbesShell.tsx', 'client/src/pages/EditorialPages.tsx', 'client/src/pages/Home.tsx'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/\u00E2\u2014/g, '\u2014'); // — -> �
  content = content.replace(/\u00C3\u0192\u00C2\u00A2\u00C3\u00A2\u00E2\u201A\u00AC\u00C3\u00A2\u201A\u00AC\u00C2/g, '\u2014'); // some crazy em dash
  content = content.replace(/Ã¢â‚¬â€� /g, '\u2014'); // string literal just in case
  content = content.replace(/Ã¢â‚¬â€�/g, '\u2014');
  content = content.replace(/Ã‚Â·/g, '\u00B7');
  content = content.replace(/Â·/g, '\u00B7');
  content = content.replace(/·/g, '\u00B7');
  content = content.replace(/⌘/g, '\u2318');
  content = content.replace(/©/g, '\u00A9');
  fs.writeFileSync(file, content, 'utf8');
});
console.log('Fixed mojibake files');
