const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Admin.tsx', 'utf8');
code = code.replace(/A/g, '·');
fs.writeFileSync('client/src/pages/Admin.tsx', code, 'utf8');
console.log('Fixed admin mojibake');
