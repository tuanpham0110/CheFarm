import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { modules, page } from './build.mjs';
export function serve(dist = false) {
  const allowed = new Set(['style.css', ...modules].map((f) => '/src/' + f));
  return createServer((req, res) => {
    try {
      const path = req.url.split('?')[0];
      res.setHeader('Cache-Control', 'no-store');
      if (path === '/' || path === '/index.html') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(dist ? readFileSync(new URL('../dist/index.html', import.meta.url)) : page(true));
      } else if (!dist && allowed.has(path)) {
        res.setHeader(
          'Content-Type',
          path.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8',
        );
        res.end(readFileSync(new URL('..' + path, import.meta.url)));
      } else {
        res.writeHead(404);
        res.end();
      }
    } catch (e) {
      console.error(e);
      res.writeHead(500);
      res.end('Build failed');
    }
  });
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT || 4173);
  serve(process.argv.includes('--dist')).listen(port, '127.0.0.1', () =>
    console.log('http://127.0.0.1:' + port),
  );
}
