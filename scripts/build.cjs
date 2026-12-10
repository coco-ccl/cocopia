const fs = require('node:fs');
const sources = require('./sources.json');
const read = p => fs.readFileSync(p, 'utf8');
let js = sources.map(p => `// ${p}\n${read(p)}`).join('\n');
let css = read('src/game.css');
let battleCss = read('src/battle.css');
for (const a of JSON.parse(read('assets/manifest.json'))) {
  const uri = 'data:' + a.mime + ';base64,' + fs.readFileSync(a.path).toString('base64');
  js = js.split('./' + a.path).join(uri);
  css = css.split('../' + a.path).join(uri);
  battleCss = battleCss.split('../' + a.path).join(uri);
}
const html = read('index.html')
  .replace('<link rel="stylesheet" href="./src/game.css">', () => '<style>' + css + '</style>')
  .replace('<link rel="stylesheet" href="./src/battle.css">', () => '<style>' + battleCss + '</style>')
  .replace(/<link rel="stylesheet" href="\.\/src\/effects\/([^"]+)">/g, (_, name) => '<style>' + read('src/effects/' + name) + '</style>')
  .replace(/<script src="\.\/src\/[^"]+"><\/script>\s*/g, '')
  .replace('</body>', () => '<script>\n' + js + '\n</script>\n<!-- Pixelfx notices\n' + read('vendor/pixelfx/LICENSE') + '\n' + read('vendor/pixelfx/NOTICE.md') + '\n-->\n</body>');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', html);
console.log('dist/index.html');
