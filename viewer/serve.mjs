// Serves _site/ at http://localhost:8123 to try a build (the workshop is in /workshop/).
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '_site');
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
export const start = port =>
  new Promise(ok => {
    const s = http.createServer((q, r) => {
      const f = path.join(site, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/[/\\]$/, '/index.html'));
      fs.readFile(f, (e, b) => {
        if (e || !f.startsWith(site)) return r.writeHead(404).end();
        r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }).end(b);
      });
    });
    s.listen(port, () => ok(s));
  });
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await start(8123);
  console.log('http://localhost:8123');
}
