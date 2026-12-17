import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { page, modules } from '../scripts/build.mjs';
import { serve } from '../scripts/server.mjs';
import { once } from 'node:events';
test('Gói HTML tự chứa và có thể tạo lại', () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.equal(html, page());
  assert.doesNotMatch(
    html,
    /<(?:script|link|img|iframe|audio|video)\b[^>]*(?:src|href)\s*=(?!["']data:)/i,
  );
  assert.match(html, /rel="icon" type="image\/png" href="data:image\/png;base64,iVBOR/);
  assert.ok(html.includes('SIL OPEN FONT LICENSE'));
  assert.ok(html.includes('chefarm_longcoc_53'));
});
test('Mọi tệp JS nguồn được nạp đúng một lần', () => {
  const files = readdirSync(new URL('../src/', import.meta.url), { recursive: true })
    .filter((n) => n.endsWith('.js'))
    .map((n) => n.replaceAll('\\', '/'));
  assert.deepEqual(files.sort(), [...modules].sort());
});
test('Máy chủ preview chỉ phục vụ trang game', async (t) => {
  const server = serve(true).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const root = 'http://127.0.0.1:' + server.address().port;
  assert.equal(await (await fetch(root)).text(), page());
  for (const path of ['/package.json', '/src/main.js', '/.git/config'])
    assert.equal((await fetch(root + path)).status, 404);
});
