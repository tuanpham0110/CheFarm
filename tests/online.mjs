import { once } from 'node:events';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { onlineServer } from '../scripts/preview-online.mjs';
import { mkdirSync } from 'node:fs';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const server = onlineServer().listen(0, '127.0.0.1');
await once(server, 'listening');
const root = 'http://127.0.0.1:' + server.address().port;
const errors = [];
const watch = (p) => {
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => errors.push(e.message));
};
try {
  mkdirSync('test-results', { recursive: true });
  const [a, b] = await Promise.all(
    [390, 1280].map(async (width) => {
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 844 : 720 },
        hasTouch: true,
      });
      return context.newPage();
    }),
  );
  for (const p of [a, b]) {
    watch(p);
    await p.goto(root);
    await p.locator('#go').tap();
    await p.evaluate(() => {
      for (let i = 0; i < 12; i++) {
        S.plots[0] = { wet: true, g: 24, ripe: S.clock };
        if (!act(0, 2)) throw Error('harvest');
        if (i >= 7) take(0, 1);
      }
      save();
    });
    await p.locator('#village').tap();
    await p.getByText('Góp 10 lượt hái').waitFor();
  }
  await a.route(
    '**/api/village',
    async (route) => {
      await route.fetch();
      await route.abort();
    },
    { times: 1 },
  );
  await a.getByText('Góp 10 lượt hái').tap();
  await a.getByText(/Chưa kết nối/).waitFor();
  await a.getByText('Góp 10 lượt hái').tap();
  await a.getByText(/10 \/ 20 lượt hái/).waitFor();
  await b.getByText('Góp 10 lượt hái').tap();
  await b.getByText(/20 \/ 20 lượt hái · 2 nông trại/).waitFor();
  await a.evaluate(() => syncVillage());
  await a.screenshot({ path: 'test-results/village.png' });
  await b.screenshot({ path: 'test-results/wide.png' });
  await a.getByText('Nhận 50 vàng', { exact: true }).tap();
  assert.deepEqual(await a.evaluate(() => [S.gold, S.stock[0]]), [310, 7]);
  assert.equal(await b.evaluate(() => S.gold), 260);
  await a.reload();
  await a.locator('#village').tap();
  await a.getByText('Đã nhận 50 vàng hôm nay').waitFor();
  const farm = await a.evaluate(() => S.festival);
  const submit = (n, day = farm.day, origin = root) =>
    fetch(root + '/api/village', {
      method: 'POST',
      headers: { 'X-Farm': farm.id, 'X-Day': day, 'X-Harvest': String(n), Origin: origin },
    });
  assert.equal((await submit(999)).status, 400);
  assert.equal((await submit(1, '2000-01-01')).status, 409);
  assert.equal((await submit(1, farm.day, 'https://example.org')).status, 403);
  assert.equal((await (await submit(3)).json()).total, 20);
  console.log('OK • hai nông trại, mất phản hồi, gửi lại, giới hạn, phần thưởng');
  const second = await a.context().newPage();
  watch(second);
  await second.goto(root);
  await a.locator('#conflict').waitFor();
  await a.evaluate(() => {
    S.gold = 0;
    save();
  });
  assert.equal(await second.evaluate(() => JSON.parse(localStorage.getItem(key)).gold), 310);
  await second.evaluate(() => {
    localStorage.setItem('chefarm_longcoc_53', localStorage.getItem(key));
    localStorage.setItem(key, '{"v":2}');
  });
  await second.reload();
  assert.deepEqual(await second.evaluate(() => [S.gold, localStorage.getItem(key + '_damaged')]), [
    310,
    '{"v":2}',
  ]);
  assert.deepEqual(errors, []);
  console.log('OK • chống ghi đè giữa hai tab, phục hồi bản lưu');
} finally {
  await browser.close();
  server.close();
}
