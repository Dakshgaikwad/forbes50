const fs = require('fs');
let code = fs.readFileSync('client/src/App.tsx', 'utf8');

const imports = `import { AboutPage, PrivacyPage, TermsPage, ContactPage, CareersPage, AccessibilityPage, NewsroomPage, CorrectionsPage, ContentLicensePage } from "./pages/StaticPages";`;

if (!code.includes('StaticPages')) {
  code = code.replace(
    'import { AuthPage, AccountPage } from "./pages/AuthPages";',
    imports + '\nimport { AuthPage, AccountPage } from "./pages/AuthPages";'
  );
}

const staticRoutes = `    <Route path="/about" component={AboutPage} />
    <Route path="/privacy" component={PrivacyPage} />
    <Route path="/terms" component={TermsPage} />
    <Route path="/contact" component={ContactPage} />
    <Route path="/careers" component={CareersPage} />
    <Route path="/accessibility" component={AccessibilityPage} />
    <Route path="/newsroom" component={NewsroomPage} />
    <Route path="/corrections" component={CorrectionsPage} />
    <Route path="/content-license" component={ContentLicensePage} />
    <Route path="/editorial-cms" component={AdminPage} />`;

if (!code.includes('<Route path="/about"')) {
  code = code.replace(
    '<Route path="/admin" component={AdminPage} />',
    '<Route path="/admin" component={AdminPage} />\n' + staticRoutes
  );
}

fs.writeFileSync('client/src/App.tsx', code, 'utf8');
console.log('App.tsx updated');
