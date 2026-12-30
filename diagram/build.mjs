// Builds the diagram page into ../viewer/_site/diagram/: one file, with everything inline.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)),
  site = path.join(here, '../viewer/_site/diagram');
const read = p => fs.readFileSync(path.join(here, p), 'utf8');
const lang = /^let LANG = [\s\S]*?\n\}\)\(\);/m.exec(read('../viewer/src/i18n.js'))[0]; // the same choice as the viewer
const app = [lang, "const L = (en, es) => (LANG === 'es' ? es : en);", ...['leds', 'lenses', 'optics', 'draw', 'ui'].map(f => read(`src/${f}.js`))].join('\n');
fs.mkdirSync(site, { recursive: true });
fs.writeFileSync(path.join(site, 'index.html'), read('src/page.html').replace('/*APP*/', () => app.replaceAll('</script', '<\\/script')));
console.log('ok    diagram');
