const fs = require('fs');
let code = fs.readFileSync('client/src/components/ForbesShell.tsx', 'utf8');
// Remove the market data pending span
code = code.replace(/\s*\{\/\* Market data integration requires.*?\*\/\}\s*\{\/\* Provide MARKET_DATA_API_KEY.*?\*\/\}\s*<span className="utility-bar__signal"[^>]*>\s*Market data configuration pending\s*<\/span>/gs, '');
fs.writeFileSync('client/src/components/ForbesShell.tsx', code, 'utf8');
console.log('Done - removed market data pending text');
