const fs = require('fs');
let code = fs.readFileSync('client/src/components/ForbesShell.tsx', 'utf8');

// Fix the garbled copyright and editorial standards lines
code = code.replace(/Ac 2026 FORBES50 Media Group\./, '\u00a9 2026 forbes50.com. All rights reserved.');
code = code.replace(/Editorial standards A[^<]+Do not reproduce without permission/, 'Editorial standards \u00b7 Do not reproduce without permission');

fs.writeFileSync('client/src/components/ForbesShell.tsx', code, 'utf8');
console.log('Copyright fixed');
