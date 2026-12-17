import test from 'node:test';
import assert from 'node:assert/strict';
import village from '../api/village.js';
import { page } from '../scripts/build.mjs';

test('Bản Vercel có Hội làng, bản chơi riêng không gọi máy chủ', () => {
  assert.match(page(false, true), /<html lang="vi" data-village>/);
  assert.doesNotMatch(page(), /<html lang="vi" data-village>/);
});

test('API Vercel chỉ chuyển tiếp thông tin đóng góp của game', async (t) => {
  const origin = 'https://che-farm-long-coc.vercel.app';
  const url = origin + '/api/village';
  const headers = {
    Origin: origin,
    'X-Farm': crypto.randomUUID(),
    'X-Day': '2026-12-17',
    'X-Harvest': '7',
    Cookie: 'private=1',
    Authorization: 'private',
  };
  const upstream = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ day: headers['X-Day'], total: 7, mine: 7, farms: 1 }),
  );
  const send = (method, originOverride = origin) =>
    village.fetch(new Request(url, { method, headers: { ...headers, Origin: originOverride } }));
  assert.equal((await send('POST', 'https://example.org')).status, 403);
  assert.equal((await send('PUT')).status, 405);
  assert.equal(upstream.mock.callCount(), 0);
  const res = await send('POST');
  assert.equal((await res.json()).total, 7);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const [service, config] = upstream.mock.calls[0].arguments;
  assert.equal(service.pathname, '/api/village');
  assert.equal(config.method, 'POST');
  assert.deepEqual([...config.headers.keys()], ['origin', 'x-day', 'x-farm', 'x-harvest']);
  assert.equal(config.headers.get('origin'), service.origin);
  assert.equal(config.headers.get('x-farm'), headers['X-Farm']);
  await send('GET');
  assert.deepEqual([...upstream.mock.calls[1].arguments[1].headers.keys()], ['x-farm']);
  upstream.mock.mockImplementation(async () => new Response('<html>Unavailable</html>'));
  assert.equal((await send('GET')).status, 502);
  upstream.mock.mockImplementation(async () => {
    throw Error('offline');
  });
  assert.equal((await send('GET')).status, 503);
});
