const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const sources = require('./sources.json');
for (const file of sources) execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
// The offline build shares a scope: also detect duplicate lexical declarations.
execFileSync(process.execPath, ['--check'], { input: sources.map(p => fs.readFileSync(p,'utf8')).join('\n'), stdio:['pipe','inherit','inherit'] });
console.log(`${sources.length} source modules checked`);
