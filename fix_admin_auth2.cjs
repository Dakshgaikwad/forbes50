const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Admin.tsx', 'utf8');

if (!code.includes('import { AuthPage }')) {
  code = 'import { AuthPage } from "./AuthPages";\n' + code;
}

code = code.replace(
  /<ForbesShell>[\s\S]*?<h1>Access restricted<\/h1>[\s\S]*?<\/ForbesShell>/,
  '<AuthPage mode="login" />'
);

code = code.replace(/Ãƒâ€šÃ‚Â·/g, '·').replace(/A/g, '·').replace(/ï¿½/g, '·');

fs.writeFileSync('client/src/pages/Admin.tsx', code, 'utf8');
console.log('Admin auth and mojibake updated securely');
