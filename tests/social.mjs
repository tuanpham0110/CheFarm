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
try {
  mkdirSync('test-results', { recursive: true });
  const [owner, guest] = await Promise.all(
    [390, 375].map((width) =>
      browser.newPage({ viewport: { width, height: 812 }, hasTouch: true }),
    ),
  );
  for (const [i, p] of [owner, guest].entries()) {
    p.setDefaultTimeout(9500);
    p.on('pageerror', (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    p.on('response', (r) => {
      if (!r.ok()) console.log('HTTP', r.status(), r.url());
    });
    await p.goto(root);
    await p.locator('#nickname').fill(i ? 'Bảo An' : 'Mộc Trà');
    await p.locator('#choices button').nth(i).tap();
    if (!i) {
      await p.locator('#shareGarden').check();
      await p.screenshot({ path: 'test-results/names.png' });
    }
    await p.locator('#go').tap();
    await p.waitForFunction(() => S.started);
    if (!i) await p.waitForFunction(() => social.data?.owner.name === 'Mộc Trà');
  }
  assert.equal(await guest.evaluate(() => S.sharing), false);
  await guest.locator('#friends').tap();
  await guest.locator('#sharing').tap();
  await guest.getByText('Mộc Trà', { exact: false }).first().waitFor();
  await guest.screenshot({ path: 'test-results/friends.png' });
  await guest.locator('#farmList button').first().tap();
  await guest.waitForFunction(() => visiting() && social.data?.owner.name === 'Mộc Trà');
  await owner.waitForFunction(() => social.data.guests.length === 1);
  assert.equal(await guest.evaluate(() => social.data.owner.scene.gold), undefined);
  await owner.locator('#face').tap();
  await owner.locator('#hands button').first().tap();
  await guest.waitForFunction(() => social.data?.owner.scene.plots.filter(Boolean).length === 2);
  assert.equal(await guest.evaluate(() => S.plots.filter(Boolean).length), 1);
  await guest.touchscreen.tap(130, 420);
  await guest.locator('#chatToggle').tap();
  await guest.locator('#chatText').fill('Chào Mộc Trà <b>🌿</b>');
  await guest.locator('#sendChat button').tap();
  await owner.waitForFunction(() => social.data.messages.length === 1);
  await owner.locator('#chatToggle').tap();
  await owner.getByText('Chào Mộc Trà <b>🌿</b>', { exact: false }).first().waitFor();
  assert.equal(await owner.locator('#chatLog b').count(), 1);
  await owner.locator('#chatText').fill('Chào bạn!');
  await owner.locator('#sendChat button').tap();
  await guest.getByText('Chào bạn!', { exact: false }).waitFor();
  await guest.screenshot({ path: 'test-results/visit.png' });
  await owner.screenshot({ path: 'test-results/host.png' });
  await guest.locator('#chatDock header button').tap();
  await guest.setViewportSize({ width: 844, height: 390 });
  await guest.waitForTimeout(400);
  await guest.screenshot({ path: 'test-results/visit-wide.png' });
  await guest.getByText('Về nhà', { exact: true }).tap();
  await guest.waitForFunction(() => !visiting() && social.data?.owner.name === 'Bảo An');
  await guest.setViewportSize({ width: 375, height: 812 });
  await guest.locator('#friends').tap();
  await guest.locator('#farmList button').first().tap();
  await guest.waitForFunction(() => visiting() && social.data);
  await owner.locator('#friends').tap();
  await owner.locator('#sharing').tap();
  await guest.waitForFunction(() => !visiting());
  await owner.reload();
  assert.deepEqual(await owner.evaluate(() => [S.name, S.sharing, S.gold]), [
    'Mộc Trà',
    false,
    257,
  ]);
  assert.deepEqual(errors, []);
  console.log('OK • tên, mở và đóng vườn, vị trí, gieo, xem vườn, chat hai chiều và về nhà');
} finally {
  await browser.close();
  server.close();
}
