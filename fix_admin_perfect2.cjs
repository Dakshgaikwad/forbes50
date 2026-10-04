const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Admin.tsx', 'utf8');
code = code.replace(/""\} A \{/g, '""} · {');
code = code.replace(/author\} A \{/g, 'author} · {');
fs.writeFileSync('client/src/pages/Admin.tsx', code, 'utf8');
console.log('Fixed A manually');
