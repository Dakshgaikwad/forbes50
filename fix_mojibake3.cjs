const fs = require('fs');
['client/src/App.tsx', 'client/src/components/ForbesShell.tsx', 'client/src/pages/EditorialPages.tsx'].forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/â€”/g, '\u2014');
  content = content.replace(/âŒ˜/g, '\u2318');
  content = content.replace(/Â©/g, '\u00A9');
  content = content.replace(/Ãƒâ€š·/g, '\u00B7');
  content = content.replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â /g, '\u2014 ');
  content = content.replace(/ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â/g, '\u2014');
  fs.writeFileSync(file, content, 'utf8');
});
console.log('Done fix_mojibake3.cjs');
