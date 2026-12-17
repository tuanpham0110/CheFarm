// Local D1 adapter for Node 22.13+. Test data lives only while the server runs.
import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import worker from '../sites/che-farm-long-coc/dist/server/index.js';

export function onlineServer() {
  const db = new DatabaseSync(':memory:');
  const migrations = new URL('../sites/che-farm-long-coc/dist/drizzle/', import.meta.url);
  for (const file of readdirSync(migrations)
    .filter((f) => f.endsWith('.sql'))
    .sort())
    db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  const DB = {
    prepare: (sql) => ({
      bind: (...args) => ({
        first: () => db.prepare(sql).get(...args),
        all: () => ({ results: db.prepare(sql).all(...args) }),
      }),
    }),
    batch(queries) {
      db.exec('BEGIN');
      try {
        const results = queries.map((q) => q.all());
        db.exec('COMMIT');
        return results;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
  const server = createServer(async (req, res) => {
    try {
      const request = new Request('http://127.0.0.1:' + server.address().port + req.url, {
        method: req.method,
        headers: req.headers,
        ...(req.method === 'POST' ? { body: req, duplex: 'half' } : {}),
      });
      const response = await worker.fetch(request, { DB });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(500).end();
    }
  });
  server.on('close', () => db.close());
  return server;
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  onlineServer().listen(4174, '127.0.0.1', () => console.log('http://127.0.0.1:4174'));
}
