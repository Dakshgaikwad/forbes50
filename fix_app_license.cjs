const fs = require('fs');
let code = fs.readFileSync('client/src/App.tsx', 'utf8');

// Add LicensePage to import
code = code.replace(
  'import { ArticlePage, CategoryPage, ProfilePage, RankingPage, UtilityPage, SearchPage } from "./pages/EditorialPages";',
  'import { ArticlePage, CategoryPage, ProfilePage, RankingPage, UtilityPage, SearchPage, LicensePage } from "./pages/EditorialPages";'
);

// Add /license route after /search route
code = code.replace(
  '<Route path="/search" component={SearchPage} />',
  '<Route path="/search" component={SearchPage} />\n    <Route path="/license" component={LicensePage} />'
);

fs.writeFileSync('client/src/App.tsx', code, 'utf8');
console.log('App.tsx updated with LicensePage');
