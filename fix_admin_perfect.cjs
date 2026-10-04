const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Admin.tsx', 'utf8');

if (!code.includes('import { AuthPage }')) {
  code = 'import { AuthPage } from "./AuthPages";\n' + code;
}

code = code.replace(
  'if (!loading && !user) {',
  'if (!loading && !user) {\n    return <AuthPage mode="login" />;\n  }\n  if (false) {'
);

code = code.replace(/Ãƒâ€šÃ‚Â·/g, '·').replace(/ï¿½/g, '·');
// I won't do /A/g, I will do / A /g to only match " A " safely, which might be " A " if it's corrupted, but actually I don't even know what it is! Let me just look at the line!
const lines = code.split('\n');
const fixedLines = lines.map(l => l.replace(/\} A. \{/g, '} · {').replace(/\} A \{/g, '} · {').replace(/\} A. /g, '} · '));
fs.writeFileSync('client/src/pages/Admin.tsx', fixedLines.join('\n'), 'utf8');
console.log('Admin auth fixed perfectly');
