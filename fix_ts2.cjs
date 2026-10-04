const fs = require('fs');
let edit = fs.readFileSync('client/src/pages/EditorialPages.tsx', 'utf8');
edit = edit.replace(/const setMeta = \(name: string, content: string, attribute = 'name'\) => \{/g, 'const setMeta = (name: string, content: string | undefined, attribute = \'name\') => {');
fs.writeFileSync('client/src/pages/EditorialPages.tsx', edit, 'utf8');
console.log('Fixed TS 2');
