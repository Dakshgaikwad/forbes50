const fs = require('fs');
let code = fs.readFileSync('client/src/pages/Admin.tsx', 'utf8');

if (!code.includes('import { AuthPage }')) {
  code = 'import { AuthPage } from "./AuthPages";\n' + code;
}

code = code.replace(
  '<ForbesShell>\n        <div className="utility-page container-narrow">\n          <p className="eyebrow">Editorial CMS</p>\n          <h1>Access restricted</h1>\n          <p className="utility-page__dek">\n            Editorial tools are available only to authorized newsroom staff.\n          </p>\n        </div>\n      </ForbesShell>',
  '<AuthPage mode="login" />'
);

fs.writeFileSync('client/src/pages/Admin.tsx', code, 'utf8');
console.log('Admin auth updated');
